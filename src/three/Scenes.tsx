import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { useEffect, type ReactNode } from 'react';
import { CarModel, type CarShape } from './CarModel';

function Lighting() {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 8, 5]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} />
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

function Podium({ radius = 2.7 }: { radius?: number }) {
  return (
    <mesh position={[0, -0.04, 0]} receiveShadow>
      <cylinderGeometry args={[radius, radius + 0.06, 0.08, 96]} />
      <meshStandardMaterial color="#8b8f96" metalness={0.2} roughness={0.55} transparent opacity={0.18} />
    </mesh>
  );
}

function Frame({ children, camera, label }: { children: ReactNode; camera: [number, number, number]; label: string }) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: camera, fov: 30 }}
      gl={{ antialias: true, alpha: true }}
      aria-label={label}
      role="img"
    >
      <Lighting />
      {children}
    </Canvas>
  );
}

export function Showroom({
  shape,
  reducedMotion,
  autoRotate = true,
  interactive = true,
}: {
  shape: CarShape;
  reducedMotion: boolean;
  autoRotate?: boolean;
  interactive?: boolean;
}) {
  return (
    <Frame camera={[6.4, 2.3, 7.1]} label={`${shape.body} kasa tipinde 3D araç modeli. Döndürmek için sürükleyin.`}>
      <group position={[0, -0.75, 0]}>
        <CarModel shape={shape} instant={reducedMotion} spinWheels={!reducedMotion && autoRotate} />
        <Podium />
        <ContactShadows position={[0, 0.001, 0]} opacity={0.55} scale={10} blur={2.4} far={2} />
      </group>
      <OrbitControls
        enabled={interactive}
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.06}
        autoRotate={autoRotate && !reducedMotion}
        autoRotateSpeed={0.7}
        minPolarAngle={Math.PI / 3.2}
        maxPolarAngle={Math.PI / 2.1}
        target={[0, -0.1, 0]}
      />
    </Frame>
  );
}

/** Kamerayı, verilen sahne genişliği her en-boy oranında kadraja sığacak mesafeye taşır. */
function FitWidth({ width }: { width: number }) {
  const camera = useThree((s) => s.camera);
  const aspect = useThree((s) => s.size.width / s.size.height);
  useEffect(() => {
    const fov = (30 * Math.PI) / 180;
    const distForWidth = width / 2 / (Math.tan(fov / 2) * aspect);
    const dist = Math.max(10, distForWidth + 1.5);
    const dir = camera.position.clone().normalize();
    camera.position.copy(dir.multiplyScalar(dist));
    camera.updateProjectionMatrix();
  }, [camera, aspect, width]);
  return null;
}

export function Lineup({ cars, reducedMotion }: { cars: (CarShape & { id: string })[]; reducedMotion: boolean }) {
  const spacing = 3.6;
  const offset = ((cars.length - 1) * spacing) / 2;
  return (
    <Frame camera={[0, 3.2, 12.5]} label={`Karşılaştırılan ${cars.length} aracın 3D yan yana görünümü. Döndürmek için sürükleyin.`}>
      <group position={[0, -0.9, 0]}>
        {cars.map((c, i) => (
          <group key={c.id ?? i} position={[i * spacing - offset, 0, 0]} rotation={[0, -Math.PI / 2 + 0.38, 0]}>
            <CarModel shape={c} instant={reducedMotion} />
            <Podium radius={1.45} />
          </group>
        ))}
        <ContactShadows position={[0, 0.001, 0]} opacity={0.5} scale={18} blur={2.4} far={2} />
      </group>
      <FitWidth width={cars.length * spacing + 1} />
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.06}
        minPolarAngle={Math.PI / 3.5}
        maxPolarAngle={Math.PI / 2.15}
        minAzimuthAngle={-Math.PI / 5}
        maxAzimuthAngle={Math.PI / 5}
        target={[0, -0.2, 0]}
      />
    </Frame>
  );
}
