"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import * as THREE from "three";

const starPositions = new Float32Array(900 * 3);
for (let i = 0; i < 900; i++) {
  const a = i * 12.9898;
  starPositions[i * 3] = Math.sin(a) * 24;
  starPositions[i * 3 + 1] = Math.cos(a * 1.7) * 13;
  starPositions[i * 3 + 2] = -8 - ((i * 7) % 35);
}

function StarField() {
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[starPositions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#8ddce5" size={0.035} sizeAttenuation transparent opacity={0.72} />
    </points>
  );
}

function Monolith({ position, height, width = 0.42 }: { position: [number, number, number]; height: number; width?: number }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, 0.62]} />
        <meshStandardMaterial color="#101c24" metalness={0.9} roughness={0.27} />
      </mesh>
      <mesh position={[0, height / 2, 0.316]}>
        <boxGeometry args={[0.025, height * 0.82, 0.018]} />
        <meshBasicMaterial color="#20d9e8" />
      </mesh>
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[width + 0.2, 0.16, 0.86]} />
        <meshStandardMaterial color="#263943" metalness={1} roughness={0.22} />
      </mesh>
    </group>
  );
}

function Portal() {
  return (
    <group position={[0, 0.05, -3.8]}>
      <mesh>
        <torusGeometry args={[2.25, 0.055, 16, 120]} />
        <meshStandardMaterial color="#1b5963" metalness={0.95} roughness={0.18} emissive="#073b43" emissiveIntensity={0.8} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[1.92, 0.018, 8, 120]} />
        <meshBasicMaterial color="#20d9e8" />
      </mesh>
      <mesh>
        <circleGeometry args={[1.82, 96]} />
        <meshBasicMaterial color="#07151c" transparent opacity={0.72} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, -0.06]}>
        <icosahedronGeometry args={[0.78, 2]} />
        <meshPhysicalMaterial color="#0d303a" metalness={0.75} roughness={0.19} clearcoat={1} emissive="#063d48" emissiveIntensity={0.45} wireframe />
      </mesh>
      <mesh position={[0, 0, 0.08]}>
        <sphereGeometry args={[0.38, 40, 40]} />
        <meshPhysicalMaterial color="#123f49" metalness={0.55} roughness={0.12} transmission={0.18} thickness={0.8} emissive="#087b88" emissiveIntensity={0.45} />
      </mesh>
    </group>
  );
}

function EnvironmentStage() {
  return (
    <>
      <color attach="background" args={["#050a0f"]} />
      <fog attach="fog" args={["#050a0f", 12, 38]} />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={["#9bdde5", "#071017", 0.7]} />
      <directionalLight position={[5, 9, 7]} intensity={2.2} color="#d8f8ff" />
      <spotLight position={[-7, 8, 2]} angle={0.42} penumbra={0.8} intensity={95} color="#20d9e8" distance={30} />
      <spotLight position={[8, 5, -5]} angle={0.5} penumbra={0.9} intensity={75} color="#1b7586" distance={28} />
      <pointLight position={[0, 0, -2]} intensity={24} color="#20d9e8" distance={12} />
      <StarField />
      <Portal />
      <Monolith position={[-5.1, -2.45, -2.3]} height={6.2} width={0.65} />
      <Monolith position={[-3.75, -2.45, -4.2]} height={4.2} />
      <Monolith position={[5.1, -2.45, -2.3]} height={6.2} width={0.65} />
      <Monolith position={[3.75, -2.45, -4.2]} height={4.2} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.48, -5]}>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#09141b" metalness={0.82} roughness={0.34} />
      </mesh>
      <gridHelper args={[80, 80, "#14505a", "#102a33"]} position={[0, -2.455, -5]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.44, -1]}>
        <ringGeometry args={[2.8, 2.84, 120]} />
        <meshBasicMaterial color="#20d9e8" transparent opacity={0.65} />
      </mesh>
      <mesh position={[0, 4.8, -7]}>
        <boxGeometry args={[16, 0.035, 0.035]} />
        <meshBasicMaterial color="#16434c" />
      </mesh>
    </>
  );
}

export default function HomepageCosmos() {
  return (
    <div className="uxit-cosmos-scene" aria-label="Cinematic three-dimensional UXIT SENSI environment">
      <Canvas
        camera={{ position: [0, 1.1, 12.5], fov: 43, near: 0.1, far: 100 }}
        dpr={[1, 1.35]}
        gl={{ alpha: false, antialias: true, powerPreference: "high-performance" }}
      >
        <Suspense fallback={null}>
          <EnvironmentStage />
        </Suspense>
      </Canvas>
    </div>
  );
}
