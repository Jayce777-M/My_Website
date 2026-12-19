"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Stars, Text, Sparkles } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

type Zone = {
  id: string;
  title: string;
  subtitle: string;
  color: string;
  position: [number, number, number];
};

const zones: Zone[] = [
  { id: "projects", title: "PROJECT LAB", subtitle: "AI · SOFTWARE · BUILDS", color: "#6fe5ff", position: [-4.3, 0.15, -1.5] },
  { id: "experience", title: "ENGINEERING HQ", subtitle: "EXPERIENCE · SKILLS", color: "#a78bfa", position: [0, 0.15, -3.1] },
  { id: "education", title: "THE ACADEMY", subtitle: "EDUCATION · LEARNING", color: "#7ef0c2", position: [4.2, 0.15, -1.4] },
];

function NeonRing({ color, radius = 1.1 }: { color: string; radius?: number }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <torusGeometry args={[radius, 0.018, 8, 72]} />
      <meshBasicMaterial color={color} transparent opacity={0.8} />
    </mesh>
  );
}

function Building({ zone, onSelect }: { zone: Zone; onSelect: (id: string) => void }) {
  const [hovered, setHovered] = useState(false);
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * (hovered ? 0.16 : 0.035);
  });

  return (
    <group position={zone.position}>
      <group ref={group}>
        <mesh position={[0, 0.72, 0]} castShadow onClick={() => onSelect(zone.id)} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
          <boxGeometry args={[1.55, 1.45, 1.25]} />
          <meshStandardMaterial color="#101d36" metalness={0.78} roughness={0.28} emissive={zone.color} emissiveIntensity={hovered ? 0.35 : 0.12} />
        </mesh>
        <mesh position={[0, 1.52, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[1.12, 0.55, 4]} />
          <meshStandardMaterial color="#172b4d" metalness={0.65} roughness={0.25} emissive={zone.color} emissiveIntensity={0.22} />
        </mesh>
        {[-0.42, 0, 0.42].map((x) => (
          <mesh key={x} position={[x, 0.78, 0.636]}>
            <boxGeometry args={[0.13, 0.62, 0.025]} />
            <meshBasicMaterial color={zone.color} />
          </mesh>
        ))}
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[1.9, 0.12, 1.65]} />
          <meshStandardMaterial color="#172b48" metalness={0.8} roughness={0.35} />
        </mesh>
      </group>
      <Float speed={1.5} floatIntensity={0.12}>
        <Text position={[0, 2.45, 0]} fontSize={0.2} color={hovered ? "#ffffff" : zone.color} anchorX="center" anchorY="middle" outlineWidth={0.012} outlineColor="#07101f">
          {zone.title}
        </Text>
        <Text position={[0, 2.18, 0]} fontSize={0.075} color="#a9bddb" anchorX="center" anchorY="middle">
          {zone.subtitle}
        </Text>
      </Float>
      <group position={[0, 0.03, 0]}>
        <NeonRing color={zone.color} radius={1.22} />
      </group>
      {hovered && <Sparkles count={18} scale={[2, 2, 2]} size={2.5} color={zone.color} />}
    </group>
  );
}



function Avatar() {
  const playerRef = useRef<THREE.Group>(null);
  const pressedKeys = useRef(new Set<string>());
  const armRefs = useRef<(THREE.Group | null)[]>([]);
  const legRefs = useRef<(THREE.Group | null)[]>([]);
  const gaitTime = useRef(0);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowleft", "arrowdown", "arrowright"].includes(key)) {
        event.preventDefault();
        pressedKeys.current.add(key);
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      pressedKeys.current.delete(event.key.toLowerCase());
    };

    const clearKeys = () => pressedKeys.current.clear();

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearKeys);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearKeys);
    };
  }, []);

  useFrame(({ camera }, delta) => {
    const player = playerRef.current;
    if (!player) return;

    const keys = pressedKeys.current;
    const moveX =
      (keys.has("d") || keys.has("arrowright") ? 1 : 0) -
      (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
    const moveZ =
      (keys.has("s") || keys.has("arrowdown") ? 1 : 0) -
      (keys.has("w") || keys.has("arrowup") ? 1 : 0);
    const isMoving = moveX !== 0 || moveZ !== 0;

    if (isMoving) {
      const direction = new THREE.Vector2(moveX, moveZ).normalize();
      const speed = 3.2;

      player.position.x = THREE.MathUtils.clamp(
        player.position.x + direction.x * speed * delta,
        -6,
        6
      );
      player.position.z = THREE.MathUtils.clamp(
        player.position.z + direction.y * speed * delta,
        -5,
        7
      );

      const targetRotation = Math.atan2(direction.x, direction.y);
      const angleDifference = Math.atan2(
        Math.sin(targetRotation - player.rotation.y),
        Math.cos(targetRotation - player.rotation.y)
      );
      player.rotation.y += angleDifference * (1 - Math.exp(-12 * delta));

      gaitTime.current += delta * 10;
    }

    // Opposite arm/leg swings create a simple alternating walk cycle.
    const gaitSwing = isMoving ? Math.sin(gaitTime.current) * 0.48 : 0;

    armRefs.current.forEach((arm, index) => {
      if (!arm) return;
      const side = index === 0 ? 1 : -1;
      arm.rotation.x = THREE.MathUtils.damp(
        arm.rotation.x,
        gaitSwing * side * 0.75,
        14,
        delta
      );
    });

    legRefs.current.forEach((leg, index) => {
      if (!leg) return;
      const side = index === 0 ? -1 : 1;
      leg.rotation.x = THREE.MathUtils.damp(
        leg.rotation.x,
        gaitSwing * side,
        14,
        delta
      );
    });

    // Third-person camera: stay behind the astronaut's current facing direction.
    const cameraOffset = new THREE.Vector3(0, 3.8, -6);
    cameraOffset.applyQuaternion(player.quaternion);

    const desiredCameraPosition = player.position.clone().add(cameraOffset);
    const lookTarget = player.position.clone().add(new THREE.Vector3(0, 1.05, 0));

    // Exponential smoothing keeps camera movement consistent across frame rates.
    const cameraSmoothing = 1 - Math.exp(-5 * delta);
    camera.position.lerp(desiredCameraPosition, cameraSmoothing);
    camera.lookAt(lookTarget);
  });

  const armor = "#18334d";
  const armorLight = "#31536f";
  const metal = "#8297a9";
  const cyan = "#00d9ff";
  const dark = "#071522";

  return (
    <group ref={playerRef} position={[2.5, 0, 3]}>

      {/* TECHNICAL BACKPACK */}
      <mesh position={[0, 1.25, -0.34]} castShadow>
        <boxGeometry args={[0.52, 0.82, 0.28]} />
        <meshStandardMaterial color={dark} metalness={0.85} roughness={0.3} />
      </mesh>

      {/* BACKPACK SIDE MODULES */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.3, 1.25, -0.3]}>
          <boxGeometry args={[0.12, 0.52, 0.22]} />
          <meshStandardMaterial color={armorLight} metalness={0.8} />
        </mesh>
      ))}

      {/* BACKPACK ENERGY CORE */}
      <mesh position={[0, 1.3, -0.5]}>
        <boxGeometry args={[0.2, 0.48, 0.04]} />
        <meshBasicMaterial color={cyan} />
      </mesh>

      {/* MAIN TORSO */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <boxGeometry args={[0.76, 0.88, 0.43]} />
        <meshStandardMaterial
          color={armor}
          metalness={0.75}
          roughness={0.35}
        />
      </mesh>

      {/* CHEST ARMOR PLATE */}
      <mesh position={[0, 1.35, 0.225]}>
        <boxGeometry args={[0.5, 0.38, 0.055]} />
        <meshStandardMaterial
          color={armorLight}
          metalness={0.8}
          roughness={0.3}
        />
      </mesh>

      {/* CHEST ENERGY DISPLAY */}
      <mesh position={[0, 1.36, 0.26]}>
        <boxGeometry args={[0.25, 0.12, 0.025]} />
        <meshBasicMaterial color={cyan} />
      </mesh>

      {/* LOWER CHEST DETAIL */}
      <mesh position={[0, 0.96, 0.23]}>
        <boxGeometry args={[0.38, 0.08, 0.04]} />
        <meshStandardMaterial color={metal} metalness={0.9} />
      </mesh>

      {/* HELMET NECK RING */}
      <mesh position={[0, 1.64, 0]}>
        <cylinderGeometry args={[0.2, 0.22, 0.12, 24]} />
        <meshStandardMaterial color={metal} metalness={0.9} />
      </mesh>

      {/* HELMET */}
      <mesh position={[0, 1.91, 0]} castShadow>
        <sphereGeometry args={[0.29, 32, 32]} />
        <meshStandardMaterial
          color="#54738a"
          metalness={0.85}
          roughness={0.22}
        />
      </mesh>

      
      {/* CURVED REFLECTIVE VISOR */}
      <mesh
        position={[0, 1.92, 0.255]}
        scale={[1, 0.48, 0.3]}
      >
        <sphereGeometry args={[0.245, 32, 24]} />
        <meshStandardMaterial
          color="#061321"
          metalness={0.95}
          roughness={0.12}
          emissive="#003b55"
          emissiveIntensity={0.7}
        />
      </mesh>

      {/* VISOR TOP LIGHT STRIP */}
      <mesh position={[0, 2.015, 0.33]}>
        <boxGeometry args={[0.35, 0.018, 0.015]} />
        <meshBasicMaterial color={cyan} />
      </mesh>

      {/* HELMET SIDE MODULES */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.29, 1.9, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.1, 20]} />
          <meshStandardMaterial color={metal} metalness={0.9} />
        </mesh>
      ))}

      {/* LEFT SHOULDER ARMOR */}
      <mesh position={[-0.43, 1.48, 0]}>
        <sphereGeometry args={[0.22, 24, 24]} />
        <meshStandardMaterial color={armorLight} metalness={0.8} />
      </mesh>

      {/* RIGHT SHOULDER ARMOR */}
      <mesh position={[0.43, 1.48, 0]}>
        <sphereGeometry args={[0.22, 24, 24]} />
        <meshStandardMaterial color={armorLight} metalness={0.8} />
      </mesh>

      {/* SHOULDER LIGHTS */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.44, 1.49, 0.19]}>
          <boxGeometry args={[0.1, 0.045, 0.025]} />
          <meshBasicMaterial color={cyan} />
        </mesh>
      ))}

      {/* ANIMATED ARMS: pivot at each shoulder */}
      {[-1, 1].map((side, index) => (
        <group
          key={side}
          ref={(node) => {
            armRefs.current[index] = node;
          }}
          position={[side * 0.45, 1.48, 0]}
        >
          <mesh position={[0, -0.33, 0]}>
            <cylinderGeometry args={[0.12, 0.105, 0.42, 20]} />
            <meshStandardMaterial color={armor} metalness={0.75} />
          </mesh>
          <mesh position={[0, -0.57, 0]}>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshStandardMaterial color={metal} metalness={0.9} />
          </mesh>
          <mesh position={[0, -0.75, 0]}>
            <cylinderGeometry args={[0.105, 0.09, 0.32, 20]} />
            <meshStandardMaterial color={armorLight} metalness={0.8} />
          </mesh>
          <mesh position={[0, -0.96, 0.02]}>
            <sphereGeometry args={[0.12, 20, 20]} />
            <meshStandardMaterial color={dark} metalness={0.6} />
          </mesh>
        </group>
      ))}

      {/* WAIST ARMOR */}
      <mesh position={[0, 0.69, 0]}>
        <boxGeometry args={[0.55, 0.18, 0.4]} />
        <meshStandardMaterial color={metal} metalness={0.85} />
      </mesh>

      {/* ANIMATED LEGS: pivot at each hip */}
      {[-1, 1].map((side, index) => (
        <group
          key={side}
          ref={(node) => {
            legRefs.current[index] = node;
          }}
          position={[side * 0.19, 0.7, 0]}
        >
          <mesh position={[0, -0.3, 0]}>
            <cylinderGeometry args={[0.15, 0.125, 0.62, 20]} />
            <meshStandardMaterial color={armor} metalness={0.75} />
          </mesh>
          <mesh position={[0, -0.5, 0.1]}>
            <boxGeometry args={[0.22, 0.19, 0.12]} />
            <meshStandardMaterial color={metal} metalness={0.9} />
          </mesh>
          <mesh position={[0, -0.63, 0]}>
            <cylinderGeometry args={[0.12, 0.12, 0.25, 20]} />
            <meshStandardMaterial color={armorLight} metalness={0.8} />
          </mesh>
          <mesh position={[0, -0.735, 0.1]}>
            <boxGeometry args={[0.25, 0.13, 0.4]} />
            <meshStandardMaterial color={dark} metalness={0.8} />
          </mesh>
        </group>
      ))}

      {/* CYAN SUIT LIGHTING */}
      <pointLight
        color="#00d9ff"
        intensity={2}
        distance={2.5}
        decay={2}
        position={[0, 1.3, 0.65]}
      />

    </group>
  );
}




function WorldScene({ onSelect }: { onSelect: (id: string) => void }) {
  const floor = useMemo(() => new THREE.PlaneGeometry(200, 200), []);
  // Camera remains stable while the first movement controller is tested.
  return (
    <>
      <color attach="background" args={["#050a16"]} />
      <fog attach="fog" args={["#050a16", 13, 32]} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[5, 9, 5]} intensity={1.8} color="#c8e4ff" />
      <pointLight position={[-5, 4, -4]} intensity={22} distance={16} color="#397cff" />
      <pointLight position={[5, 3, -2]} intensity={16} distance={12} color="#a56bff" />
      <mesh geometry={floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]}>
        <meshStandardMaterial color="#080f20" metalness={0.45} roughness={0.7} />
      </mesh>
      <gridHelper args={[42, 42, "#1a4970", "#10233d"]} position={[0, -0.055, 0]} />
      <Stars radius={70} depth={45} count={1800} factor={3} saturation={0.4} fade speed={0.35} />
      <Sparkles count={90} scale={[18, 8, 18]} size={1.7} speed={0.25} color="#7bdcff" />
      <Float speed={0.45} rotationIntensity={0.08} floatIntensity={0.1}>
        <mesh position={[0, 4.8, -5]}>
          <icosahedronGeometry args={[1.2, 1]} />
          <meshBasicMaterial color="#2358a3" 
          wireframe 
          transparent 
          opacity={0.18} 
          />
        </mesh>
      </Float>
      {zones.map((zone) => <Building key={zone.id} zone={zone} onSelect={onSelect} />)}
      <Avatar />
      <mesh position={[4.15, -0.03, 2.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.82, 48]} />
        <meshBasicMaterial color="#65dfff" transparent opacity={0.09} />
      </mesh>
    </>
  );
}

export default function WorldCanvas({ onSelect }: { onSelect: (id: string) => void }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return <div className="world-canvas" aria-hidden="true" />;
  return (
    <div className="world-canvas" aria-label="Interactive 3D developer universe. Select a glowing building to explore a section.">
      <Canvas camera={{ position: [2.5, 3.8, -3], fov: 50 }} dpr={[1, 1.6]} gl={{ antialias: true, alpha: false }}>
        <Suspense fallback={null}>
          <WorldScene onSelect={onSelect} />
        </Suspense>
      </Canvas>
    </div>
  );
}
