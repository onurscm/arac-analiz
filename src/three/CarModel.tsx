import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { BodyType } from '../data/cars';

export interface CarShape {
  body: BodyType;
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  wheelbaseMm: number;
  color: string;
}

/** Kasa tipine göre profil oranları (uzunluk/yükseklik yüzdeleri). */
const PROFILES: Record<BodyType, number[]> = {
  //            clear body  hood  cabF  cabR   roofF roofR  wheelR
  sedan:     [0.17, 0.52, 0.24, 0.17, -0.27, 0.0,  -0.16, 0.34],
  hatchback: [0.17, 0.53, 0.2,  0.2,  -0.46, 0.04, -0.38, 0.33],
  suv:       [0.24, 0.55, 0.2,  0.18, -0.45, 0.03, -0.4,  0.38],
  station:   [0.17, 0.52, 0.24, 0.17, -0.47, 0.01, -0.44, 0.34],
  mpv:       [0.2,  0.48, 0.16, 0.28, -0.47, 0.12, -0.45, 0.34],
};

function targetVector(s: CarShape): number[] {
  return [s.lengthMm / 1000, s.widthMm / 1000, s.heightMm / 1000, s.wheelbaseMm / 1000, ...PROFILES[s.body]];
}

interface Arch {
  x: number;
  cy: number;
  r: number;
}

/** Yan profil: kavisli burun, eğimli kaput ve tekerlek davlumbazları. */
function bodyShape(L: number, h: number, hood: number, arches: Arch[]) {
  const s = new THREE.Shape();
  const r = 0.14;
  const x0 = -L / 2;
  const x1 = L / 2;
  s.moveTo(x0 + r, 0);
  // Alt kenar boyunca arkadan öne; her aksta yarım daire oyuk
  for (const a of [...arches].sort((p, q) => p.x - q.x)) {
    const dy = Math.min(a.r - 0.001, Math.abs(a.cy));
    const dx = Math.sqrt(a.r * a.r - dy * dy);
    s.lineTo(a.x - dx, 0);
    s.absarc(a.x, a.cy, a.r, Math.atan2(-a.cy, -dx), Math.atan2(-a.cy, dx), true);
  }
  s.lineTo(x1 - r * 1.6, 0);
  s.quadraticCurveTo(x1, 0, x1, h * 0.4);
  s.quadraticCurveTo(x1, h * 0.82, x1 - hood * 0.45, h * 0.94);
  s.lineTo(x1 - hood, h);
  s.lineTo(x0 + 0.22, h);
  s.quadraticCurveTo(x0, h, x0, h * 0.7);
  s.lineTo(x0, r);
  s.quadraticCurveTo(x0, 0, x0 + r, 0);
  return s;
}

function cabinShape(cf: number, cr: number, rf: number, rr: number, h: number) {
  const s = new THREE.Shape();
  s.moveTo(cr, 0);
  s.lineTo(cf, 0);
  s.quadraticCurveTo(rf + (cf - rf) * 0.25, h * 0.92, rf, h);
  s.lineTo(rr + 0.05, h);
  s.quadraticCurveTo(rr, h, rr - (rr - cr) * 0.12, h * 0.85);
  s.lineTo(cr, 0);
  return s;
}

const extrude = (shape: THREE.Shape, depth: number, bevel: number) => {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 16,
  });
  g.translate(0, 0, -depth / 2);
  return g;
};

interface Props {
  shape: CarShape;
  /** Animasyonsuz anında geçiş (azaltılmış hareket) */
  instant?: boolean;
  spinWheels?: boolean;
}

export function CarModel({ shape, instant = false, spinWheels = false }: Props) {
  const current = useRef<number[]>(targetVector(shape));
  const target = useRef<number[]>(targetVector(shape));
  const dirty = useRef(true);

  const bodyRef = useRef<THREE.Mesh>(null);
  const cabinRef = useRef<THREE.Mesh>(null);
  const roofRef = useRef<THREE.Mesh>(null);
  const wheelRefs = useRef<(THREE.Group | null)[]>([]);
  const lightsRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Group>(null);

  const paint = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: shape.color,
        metalness: 0.55,
        roughness: 0.32,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
      }),
    // renk değişimi aşağıda yumuşakça uygulanır
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const glass = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#0d1117', metalness: 0.2, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.92 }),
    [],
  );
  const targetColor = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    target.current = targetVector(shape);
    targetColor.set(shape.color);
    if (instant) {
      current.current = [...target.current];
      paint.color.copy(targetColor);
    }
    dirty.current = true;
  }, [shape, instant, paint, targetColor]);

  useEffect(
    () => () => {
      bodyRef.current?.geometry.dispose();
      cabinRef.current?.geometry.dispose();
      paint.dispose();
      glass.dispose();
    },
    [paint, glass],
  );

  useFrame((_, dt) => {
    const delta = Math.min(dt, 1 / 30);
    paint.color.lerp(targetColor, 1 - Math.exp(-6 * delta));

    if (spinWheels) {
      for (const w of wheelRefs.current) if (w) w.children[0].rotation.y -= delta * 4;
    }

    if (!dirty.current) return;
    const c = current.current;
    const t = target.current;
    let settled = true;
    for (let i = 0; i < c.length; i++) {
      // Kritik sönümlü yaklaşım: aşma yok, akıcı oturma
      c[i] = THREE.MathUtils.damp(c[i], t[i], 7, delta);
      if (Math.abs(c[i] - t[i]) > 1e-4) settled = false;
      else c[i] = t[i];
    }
    if (settled) dirty.current = false;

    const [L, W, H, wb, clear, bodyFrac, hood, cabF, cabR, roofF, roofR, wheelR] = c;
    const ground = clear * 1.0;
    const bodyH = (H - ground) * bodyFrac;
    const cabinH = H - ground - bodyH - 0.04;

    const axleOffset = -0.03 * L;
    const frontX = wb / 2 + axleOffset;
    const rearX = -wb / 2 + axleOffset;
    const archR = wheelR + 0.05;
    const arches = [frontX, rearX].map((x) => ({ x, cy: wheelR - ground, r: archR }));

    const body = bodyRef.current!;
    body.geometry.dispose();
    body.geometry = extrude(bodyShape(L, bodyH, L * hood, arches), W - 0.16, 0.06);
    body.position.y = ground;

    const cabin = cabinRef.current!;
    cabin.geometry.dispose();
    cabin.geometry = extrude(cabinShape(L * cabF, L * cabR, L * roofF, L * roofR, cabinH), W * 0.72, 0.05);
    cabin.position.y = ground + bodyH;

    const roof = roofRef.current!;
    const roofLen = Math.max(0.2, L * (roofF - roofR) - 0.05);
    roof.scale.set(roofLen, 0.03, W * 0.74);
    roof.position.set(L * ((roofF + roofR) / 2) - 0.02, ground + bodyH + cabinH + 0.03, 0);

    const track = W / 2 - 0.15;
    const positions: [number, number][] = [
      [frontX, track],
      [frontX, -track],
      [rearX, track],
      [rearX, -track],
    ];
    positions.forEach(([x, z], i) => {
      const w = wheelRefs.current[i];
      if (!w) return;
      w.position.set(x, wheelR, z);
      w.scale.setScalar(wheelR / 0.33);
    });

    lightsRef.current?.position.set(L / 2 - 0.02, ground + bodyH * 0.62, 0);
    tailRef.current?.position.set(-L / 2 + 0.01, ground + bodyH * 0.7, 0);
    if (lightsRef.current) lightsRef.current.scale.set(1, 1, W / 1.8);
    if (tailRef.current) tailRef.current.scale.set(1, 1, W / 1.8);
  });

  return (
    <group>
      <mesh ref={bodyRef} material={paint} castShadow receiveShadow />
      <mesh ref={cabinRef} material={glass} castShadow />
      <mesh ref={roofRef} material={paint} castShadow>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>

      {[0, 1, 2, 3].map((i) => (
        <group key={i} ref={(el) => { wheelRefs.current[i] = el; }}>
          <group rotation={[Math.PI / 2, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.33, 0.33, 0.26, 40]} />
              <meshStandardMaterial color="#111214" roughness={0.85} />
            </mesh>
            <mesh position={[0, i % 2 === 0 ? 0.132 : -0.132, 0]}>
              <cylinderGeometry args={[0.23, 0.23, 0.012, 10]} />
              <meshStandardMaterial color="#c9ccd1" metalness={0.9} roughness={0.25} />
            </mesh>
          </group>
        </group>
      ))}

      <group ref={lightsRef}>
        {[0.55, -0.55].map((z) => (
          <mesh key={z} position={[0, 0, z]}>
            <boxGeometry args={[0.04, 0.07, 0.38]} />
            <meshStandardMaterial color="#ffffff" emissive="#eaf2ff" emissiveIntensity={2.2} />
          </mesh>
        ))}
      </group>
      <group ref={tailRef}>
        <mesh>
          <boxGeometry args={[0.03, 0.05, 1.5]} />
          <meshStandardMaterial color="#ff2d2d" emissive="#ff1f1f" emissiveIntensity={1.6} />
        </mesh>
      </group>
    </group>
  );
}
