import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import interDisplayBold from './inter-display-bold.json';

/** 3D sahnede gösterilecek araç: marka, model ve boya rengi. */
export interface NameShape {
  brand: string;
  model: string;
  color: string;
}

const font = new Font(interDisplayBold as never);

/** Kasa tipini tekrar eden son ekleri 3D yazıdan çıkarır: "C 200 Sedan" → "C 200". */
export function displayModel(model: string): string {
  return model.replace(/\s+(Sedan|Combi|Variant|Hatchback)$/i, '');
}

/** Çok koyu boyaları, hem açık hem koyu zeminde okunacak en düşük parlaklığa çeker. */
export function readablePaint(hex: string): THREE.Color {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl, THREE.SRGBColorSpace);
  if (hsl.l < 0.3) c.setHSL(hsl.h, Math.min(hsl.s, 0.55), 0.3, THREE.SRGBColorSpace);
  return c;
}

function textGeometry(text: string, size: number, depth: number, bevel: number) {
  const g = new TextGeometry(text, {
    font,
    size,
    depth,
    curveSegments: 10,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel * 0.5,
    bevelSegments: 4,
  });
  g.computeBoundingBox();
  const b = g.boundingBox!;
  // Yatayda ortala, tabanı y=0'a, derinliği merkeze al
  g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
  g.computeBoundingBox();
  return g;
}

interface Built {
  model: THREE.BufferGeometry;
  brand: THREE.BufferGeometry;
  /** Grubu maxWidth'e sığdıran ölçek */
  fit: number;
  brandY: number;
}

function build(shape: NameShape, maxWidth: number, maxScale: number): Built {
  const model = textGeometry(displayModel(shape.model), 1, 0.3, 0.02);
  const brand = textGeometry(shape.brand.toUpperCase() /* marka adları özel isim: Fiat → FIAT */, 0.28, 0.05, 0.006);
  const mw = model.boundingBox!.max.x - model.boundingBox!.min.x;
  const bw = brand.boundingBox!.max.x - brand.boundingBox!.min.x;
  const mh = model.boundingBox!.max.y;
  const fit = Math.min(maxScale, maxWidth / Math.max(mw, bw, 0.001));
  return { model, brand, fit, brandY: mh + 0.22 };
}

interface Props {
  shape: NameShape;
  /** Sahnede kaplanabilecek en fazla genişlik (birim) */
  maxWidth?: number;
  /** Kısa adların büyütülebileceği en fazla ölçek */
  maxScale?: number;
  /** Animasyonsuz anında geçiş (azaltılmış hareket) */
  instant?: boolean;
  /** İmleç/dokunuşla hafif eğilme */
  follow?: boolean;
}

/**
 * Ekstrüde 3D marka + model yazısı. Araç değişince eski yazı geriye devrilir,
 * yenisi aynı yoldan kalkar (simetrik giriş/çıkış). Değerler kritik sönümlü
 * yaklaşımla güncellenir; her an yeni hedefe yön değiştirebilir.
 */
export function NameModel({ shape, maxWidth = 4.4, maxScale = 1, instant = false, follow = true }: Props) {
  const group = useRef<THREE.Group>(null);
  const flip = useRef<THREE.Group>(null);
  const modelMesh = useRef<THREE.Mesh>(null);
  const brandMesh = useRef<THREE.Mesh>(null);

  const paint = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: readablePaint(shape.color), metalness: 0.4, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 }),
    // renk aşağıda yumuşakça uygulanır
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const chrome = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#c9ccd2', metalness: 1, roughness: 0.22, clearcoat: 0.6 }), []);
  const targetColor = useMemo(() => readablePaint(shape.color), [shape.color]);

  const shown = useRef<string>('');
  const pending = useRef<NameShape>(shape);
  const angle = useRef(0); // 0 = dik, π/2 = devrik
  const phase = useRef<'in' | 'out' | 'idle'>('idle');

  const apply = (s: NameShape) => {
    const b = build(s, maxWidth, maxScale);
    modelMesh.current!.geometry.dispose();
    modelMesh.current!.geometry = b.model;
    brandMesh.current!.geometry.dispose();
    brandMesh.current!.geometry = b.brand;
    brandMesh.current!.position.y = b.brandY;
    group.current!.scale.setScalar(b.fit);
    shown.current = s.brand + '|' + s.model;
  };

  useEffect(() => {
    pending.current = shape;
    const key = shape.brand + '|' + shape.model;
    if (!shown.current || instant) {
      apply(shape);
      paint.color.copy(readablePaint(shape.color));
      angle.current = 0;
      phase.current = 'idle';
    } else if (key !== shown.current) {
      phase.current = 'out';
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shape.brand, shape.model, shape.color, instant, maxWidth, maxScale]);

  useEffect(
    () => () => {
      modelMesh.current?.geometry.dispose();
      brandMesh.current?.geometry.dispose();
      paint.dispose();
      chrome.dispose();
    },
    [paint, chrome],
  );

  useFrame((state, dt) => {
    const delta = Math.min(dt, 1 / 30);
    paint.color.lerp(targetColor, 1 - Math.exp(-6 * delta));

    if (phase.current === 'out') {
      angle.current = THREE.MathUtils.damp(angle.current, Math.PI / 2 + 0.05, 14, delta);
      if (angle.current > Math.PI / 2 - 0.02) {
        apply(pending.current);
        phase.current = 'in';
      }
    } else if (phase.current === 'in') {
      angle.current = THREE.MathUtils.damp(angle.current, 0, 9, delta);
      if (Math.abs(angle.current) < 1e-3) {
        angle.current = 0;
        phase.current = 'idle';
      }
    }
    if (flip.current) flip.current.rotation.x = -angle.current;

    if (follow && group.current && !instant) {
      const ty = state.pointer.x * 0.35;
      const tx = -state.pointer.y * 0.08;
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, ty, 4, delta);
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, tx, 4, delta);
    }
  });

  return (
    <group ref={group}>
      {/* Devrilme ekseni yazının alt kenarı: yere yatıp kalkar */}
      <group ref={flip}>
        <mesh ref={modelMesh} material={paint} castShadow receiveShadow />
        <mesh ref={brandMesh} material={chrome} castShadow />
      </group>
    </group>
  );
}
