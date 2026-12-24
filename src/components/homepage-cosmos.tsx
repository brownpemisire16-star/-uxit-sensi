"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles, Stars } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";

function Portal() {
  const portal = useRef<THREE.Group>(null);
  const innerRing = useRef<THREE.Mesh>(null);
  const core = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (portal.current) portal.current.rotation.z += delta * 0.055;
    if (innerRing.current) innerRing.current.rotation.z -= delta * 0.12;
    if (core.current) {
      core.current.rotation.y += delta * 0.16;
      core.current.rotation.x += delta * 0.07;
    }
  });

  return (
    <group position={[0, 0, -1]}>
      <mesh ref={core}>
        <sphereGeometry args={[1.13, 48, 48]} />
        <meshStandardMaterial
          color="#061820"
          emissive="#087c91"
          emissiveIntensity={1.8}
          metalness={0.85}
          roughness={0.22}
        />
      </mesh>

      <mesh position={[0, 0, 0.1]}>
        <sphereGeometry args={[0.83, 40, 40]} />
        <meshBasicMaterial
          color="#20d9e8"
          transparent
          opacity={0.12}
        />
      </mesh>

      <group ref={portal}>
        <mesh>
          <torusGeometry args={[1.72, 0.045, 12, 120]} />
          <meshStandardMaterial
            color="#20d9e8"
            emissive="#20d9e8"
            emissiveIntensity={2.5}
            metalness={0.7}
            roughness={0.2}
          />
        </mesh>

        <mesh rotation={[0, 0, Math.PI / 4]}>
          <torusGeometry args={[2.05, 0.018, 8, 120]} />
          <meshBasicMaterial
            color="#75f7ff"
            transparent
            opacity={0.7}
          />
        </mesh>

        <mesh rotation={[0, 0, -Math.PI / 5]}>
          <torusGeometry args={[2.32, 0.025, 8, 120]} />
          <meshBasicMaterial
            color="#087c91"
            transparent
            opacity={0.85}
          />
        </mesh>
      </group>

      <mesh ref={innerRing} rotation={[0, 0, Math.PI / 3]}>
        <torusGeometry args={[1.38, 0.025, 8, 100]} />
        <meshBasicMaterial color="#a4fbff" />
      </mesh>

      <pointLight color="#20d9e8" intensity={35} distance={9} />
    </group>
  );
}

function OrbitingObjects() {
  const orbit = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (orbit.current) orbit.current.rotation.y += delta * 0.12;
  });

  return (
    <group ref={orbit} position={[0, 0, -1]}>
      <mesh position={[2.85, 0.35, -0.7]}>
        <icosahedronGeometry args={[0.16, 1]} />
        <meshStandardMaterial
          color="#20d9e8"
          emissive="#20d9e8"
          emissiveIntensity={2}
          metalness={0.8}
        />
      </mesh>

      <mesh position={[-2.75, -0.6, -0.4]}>
        <octahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial
          color="#8af8ff"
          emissive="#087c91"
          emissiveIntensity={1.8}
          metalness={0.9}
        />
      </mesh>

      <mesh position={[0.3, 2.45, -1]}>
        <dodecahedronGeometry args={[0.13, 0]} />
        <meshBasicMaterial color="#b7fbff" />
      </mesh>
    </group>
  );
}

function DistantPlanet() {
  const planet = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (planet.current) planet.current.rotation.y += delta * 0.08;
  });

  return (
    <Float speed={0.5} rotationIntensity={0.12} floatIntensity={0.2}>
      <mesh ref={planet} position={[3.5, -1.65, -3.5]}>
        <sphereGeometry args={[0.67, 32, 32]} />
        <meshStandardMaterial
          color="#102c3b"
          emissive="#073b50"
          emissiveIntensity={0.7}
          metalness={0.65}
          roughness={0.72}
        />
      </mesh>
      <mesh position={[3.5, -1.65, -3.5]} rotation={[0.55, 0.2, -0.35]}>
        <torusGeometry args={[0.9, 0.018, 8, 90]} />
        <meshBasicMaterial
          color="#20d9e8"
          transparent
          opacity={0.55}
        />
      </mesh>
    </Float>
  );
}

function CosmicWorld() {
  return (
    <>
      <color attach="background" args={["#050b12"]} />
      <fog attach="fog" args={["#050b12", 10, 24]} />

      <ambientLight intensity={0.65} />
      <pointLight position={[4, 4, 5]} color="#20d9e8" intensity={22} />
      <pointLight position={[-5, -2, 2]} color="#087c91" intensity={12} />

      <Stars
        radius={75}
        depth={45}
        count={1300}
        factor={3}
        saturation={0.25}
        fade
        speed={0.25}
      />

      <Sparkles
        count={85}
        scale={10}
        size={2}
        speed={0.25}
        opacity={0.65}
        color="#65efff"
      />

      <Portal />
      <OrbitingObjects />
      <DistantPlanet />
    </>
  );
}

export default function HomepageCosmos() {
  return (
    <div className="uxit-cosmos-scene" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 9], fov: 43 }}
        dpr={[1, 1.35]}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        }}
      >
        <CosmicWorld />
      </Canvas>
    </div>
  );
}
