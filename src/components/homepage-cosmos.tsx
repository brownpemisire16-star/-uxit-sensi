"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, RoundedBox, Text } from "@react-three/drei";
import { Suspense, useRef } from "react";
import * as THREE from "three";

function ScreenInterface() {
  const cyan = "#20d9e8";
  const rows = [
    { label: "GENERAL", value: "184", width: 0.88 },
    { label: "RED DOT", value: "178", width: 0.78 },
    { label: "2X SCOPE", value: "169", width: 0.69 },
    { label: "4X SCOPE", value: "155", width: 0.57 },
    { label: "SNIPER", value: "92", width: 0.36 },
  ];

  return (
    <group position={[0, 0, 0.061]}>
      <mesh position={[0, 1.23, 0]}>
        <planeGeometry args={[1.18, 0.35]} />
        <meshBasicMaterial color="#08141b" />
      </mesh>
      <Text position={[-0.49, 1.28, 0.002]} fontSize={0.105} color="#eaffff" anchorX="left">
        UXIT <Text color={cyan}>SENSI</Text>
      </Text>
      <Text position={[-0.49, 1.12, 0.002]} fontSize={0.055} color="#78aab5" anchorX="left">
        PLAYER CONTROL CENTER
      </Text>
      <Text position={[-0.49, 0.78, 0.002]} fontSize={0.085} color="#eaffff" anchorX="left">
        YOUR SENSITIVITY
      </Text>
      <Text position={[-0.49, 0.62, 0.002]} fontSize={0.052} color="#6e9ba6" anchorX="left">
        PERSONAL PROFILE  /  FREE FIRE
      </Text>
      {rows.map((row, index) => {
        const y = 0.28 - index * 0.39;
        return (
          <group key={row.label}>
            <Text position={[-0.49, y, 0.003]} fontSize={0.062} color="#b7d4da" anchorX="left">
              {row.label}
            </Text>
            <Text position={[0.49, y, 0.003]} fontSize={0.065} color={cyan} anchorX="right">
              {row.value}
            </Text>
            <mesh position={[0, y - 0.12, 0]}>
              <planeGeometry args={[0.98, 0.035]} />
              <meshBasicMaterial color="#1a3038" />
            </mesh>
            <mesh position={[-0.49 + (0.98 * row.width) / 2, y - 0.12, 0.003]}>
              <planeGeometry args={[0.98 * row.width, 0.035]} />
              <meshBasicMaterial color={cyan} />
            </mesh>
          </group>
        );
      })}
      <mesh position={[0, -1.83, 0]}>
        <planeGeometry args={[1.18, 0.28]} />
        <meshBasicMaterial color="#0d252d" />
      </mesh>
      <Text position={[0, -1.83, 0.003]} fontSize={0.06} color={cyan}>
        GENERATE  YOUR  PROFILE
      </Text>
    </group>
  );
}

function PhoneModel() {
  const phone = useRef<THREE.Group>(null);
  const target = useRef(new THREE.Vector2(0, 0));

  useFrame((state, delta) => {
    if (!phone.current) return;
    target.current.set(
      (state.pointer.x * 0.16),
      (state.pointer.y * 0.11)
    );
    phone.current.rotation.y = THREE.MathUtils.damp(phone.current.rotation.y, -0.22 + target.current.x, 4, delta);
    phone.current.rotation.x = THREE.MathUtils.damp(phone.current.rotation.x, 0.06 - target.current.y, 4, delta);
  });

  return (
    <Float speed={1.05} rotationIntensity={0.035} floatIntensity={0.12}>
      <group ref={phone} rotation={[0.06, -0.22, -0.035]} scale={0.94}>
        {/* Precision-machined titanium frame */}
        <RoundedBox args={[1.48, 3.12, 0.19]} radius={0.19} smoothness={8}>
          <meshStandardMaterial color="#8b9ba2" metalness={0.96} roughness={0.2} />
        </RoundedBox>
        {/* Rear glass and front black bezel */}
        <RoundedBox args={[1.435, 3.075, 0.055]} radius={0.17} smoothness={8} position={[0, 0, 0.105]}>
          <meshPhysicalMaterial color="#05090d" metalness={0.28} roughness={0.12} clearcoat={1} clearcoatRoughness={0.08} />
        </RoundedBox>
        <RoundedBox args={[1.31, 2.91, 0.012]} radius={0.13} smoothness={8} position={[0, 0, 0.137]}>
          <meshBasicMaterial color="#07141a" />
        </RoundedBox>
        {/* Screen content */}
        <group position={[0, 0, 0.145]} scale={0.82}>
          <ScreenInterface />
        </group>
        {/* Camera island and lens */}
        <RoundedBox args={[0.42, 0.105, 0.035]} radius={0.05} smoothness={6} position={[0, 1.405, 0.15]}>
          <meshPhysicalMaterial color="#020609" metalness={0.35} roughness={0.18} />
        </RoundedBox>
        <mesh position={[0.12, 1.405, 0.171]}>
          <circleGeometry args={[0.027, 24]} />
          <meshBasicMaterial color="#172b36" />
        </mesh>
        {/* Side controls */}
        <RoundedBox args={[0.045, 0.43, 0.075]} radius={0.018} smoothness={4} position={[0.755, 0.65, 0]}>
          <meshStandardMaterial color="#aab8bd" metalness={0.95} roughness={0.24} />
        </RoundedBox>
        <RoundedBox args={[0.045, 0.29, 0.075]} radius={0.018} smoothness={4} position={[-0.755, 0.75, 0]}>
          <meshStandardMaterial color="#aab8bd" metalness={0.95} roughness={0.24} />
        </RoundedBox>
        <RoundedBox args={[0.045, 0.29, 0.075]} radius={0.018} smoothness={4} position={[-0.755, 0.36, 0]}>
          <meshStandardMaterial color="#aab8bd" metalness={0.95} roughness={0.24} />
        </RoundedBox>
      </group>
    </Float>
  );
}

function Stage() {
  return (
    <>
      <color attach="background" args={["#080d12"]} />
      <ambientLight intensity={1.15} />
      <directionalLight position={[4, 5, 6]} intensity={3.2} color="#e8fbff" />
      <pointLight position={[-4, 1, 2]} intensity={38} distance={9} color="#20d9e8" />
      <pointLight position={[3, -3, -2]} intensity={22} distance={8} color="#087c91" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.9, 0]}>
        <circleGeometry args={[2.35, 64]} />
        <meshStandardMaterial color="#0c2028" metalness={0.82} roughness={0.34} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.875, 0]}>
        <ringGeometry args={[1.9, 1.94, 96]} />
        <meshBasicMaterial color="#20d9e8" />
      </mesh>
      <PhoneModel />
    </>
  );
}

export default function HomepageCosmos() {
  return (
    <div className="uxit-cosmos-scene" aria-label="Interactive 3D smartphone showing UXIT SENSI">
      <Canvas
        camera={{ position: [0, 0, 6.4], fov: 37 }}
        dpr={[1, 1.25]}
        gl={{ alpha: false, antialias: true, powerPreference: "low-power" }}
      >
        <Suspense fallback={null}>
          <Stage />
        </Suspense>
      </Canvas>
    </div>
  );
}
