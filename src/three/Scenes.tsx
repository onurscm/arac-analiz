import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { useEffect, type ReactNode } from 'react';
import * as THREE from 'three';
import { NameModel, type NameShape } from './NameModel';

function Lighting() {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 7, 6]} intensity={1.5} castShadow shadow-mapSize={[1024, 1024]} />
      {/* Ön dolgu ışığı: koyu boyalı harflerin yüzü okunur kalsın */}
      <directionalLight position={[0, 1.5, 8]} intensity={0.9} />
      {/* Yerel ışık panelleri — ağdan HDR indirmeye gerek yok */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[6, 2, -2]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="ring" intensity={2} position={[0, 1, 8]} scale={3} />
      </Environment>
    </>
  );
}

function Plinth({ width, depth = 1.3 }: { width: number; depth?: number }) {
  return (
    <mesh position={[0, -0.06, 0]} receiveShadow>
      <boxGeometry args={[width, 0.12, depth]} />
      <meshStandardMaterial color="#8b8f96" metalness={0.2} roughness={0.55} transparent opacity={0.16} />
    </mesh>
  );
}

function Frame({ children, camera, label }: { children: ReactNode; camera: [number, number, number]; label: string }) {
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: camera, fov: 30 }} gl={{ antialias: true, alpha: true }} aria-label={label} role="img">
      <Lighting />
      {children}
    </Canvas>
  );
}

const TARGET: [number, number, number] = [0, 0.15, 0];

/** Kamerayı, verilen sahne genişliği ve yüksekliği her en-boy oranında kadraja sığacak mesafeye taşır. */
function FitWidth({
  width,
  height = 2,
  min = 4.5,
  target = TARGET,
  dir,
}: {
  width: number;
  height?: number;
  min?: number;
  target?: [number, number, number];
  /** Kameranın bakış yönü (hedefe göre); verilmezse mevcut yön korunur */
  dir?: [number, number, number];
}) {
  const camera = useThree((s) => s.camera);
  const aspect = useThree((s) => s.size.width / s.size.height);
  useEffect(() => {
    const t = Math.tan((30 * Math.PI) / 180 / 2);
    const dist = Math.max(min, width / 2 / (t * aspect) + 1, height / 2 / t + 1);
    const d = (dir ? new THREE.Vector3(...dir) : camera.position.clone().sub(new THREE.Vector3(...target))).normalize();
    camera.position.copy(d.multiplyScalar(dist).add(new THREE.Vector3(...target)));
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
    // dir/target dizileri her render'da yeni; değerlerine göre güncelle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera, aspect, width, height, min, ...target, ...(dir ?? [])]);
  return null;
}

export function Showroom({ shape, reducedMotion }: { shape: NameShape; reducedMotion: boolean }) {
  return (
    <Frame camera={[1.6, 1.5, 7]} label={`${shape.brand} ${shape.model} — 3D marka ve model yazısı`}>
      <group position={[0, -0.75, 0]}>
        <NameModel shape={shape} maxWidth={3.8} maxScale={1.35} instant={reducedMotion} />
        <Plinth width={4.4} />
        <ContactShadows position={[0, 0.001, 0]} opacity={0.5} scale={10} blur={2.4} far={2} />
      </group>
      <FitWidth width={4.5} height={2.2} />
    </Frame>
  );
}

function LineupContent({ cars, reducedMotion }: { cars: (NameShape & { id: string })[]; reducedMotion: boolean }) {
  // Dar ekranda (telefon) isimler alt alta, genişte yan yana dizilir
  const narrow = useThree((s) => s.size.width / s.size.height < 1.2);
  const spacing = narrow ? 2.1 : 3.2;
  const offset = ((cars.length - 1) * spacing) / 2;
  const itemWidth = narrow ? 3.6 : spacing * 0.82;
  return (
    <>
      <group position={[0, narrow ? -0.85 : -0.6, 0]}>
        {cars.map((c, i) => (
          <group key={c.id} position={narrow ? [0, (cars.length - 1 - i) * spacing - offset, -i * 0.01] : [i * spacing - offset, 0, 0]}>
            <NameModel shape={c} maxWidth={itemWidth} maxScale={1} instant={reducedMotion} />
            <Plinth width={itemWidth + 0.4} depth={1} />
          </group>
        ))}
        <ContactShadows position={[0, narrow ? -offset + 0.001 : 0.001, 0]} opacity={0.45} scale={18} blur={2.4} far={2} />
      </group>
      {narrow ? (
        <FitWidth width={itemWidth + 0.6} height={(cars.length - 1) * spacing + 2.2} target={[0, -0.1, 0]} dir={[0, 0.12, 1]} />
      ) : (
        <FitWidth width={cars.length * spacing + 0.4} min={6} />
      )}
    </>
  );
}

export function Lineup({ cars, reducedMotion }: { cars: (NameShape & { id: string })[]; reducedMotion: boolean }) {
  return (
    <Frame camera={[0, 2.2, 12]} label={`Karşılaştırılan araçlar: ${cars.map((c) => `${c.brand} ${c.model}`).join(', ')}`}>
      <LineupContent cars={cars} reducedMotion={reducedMotion} />
    </Frame>
  );
}
