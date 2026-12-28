"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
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
  { id: "projects", title: "PROJECT LAB", subtitle: "AI · SOFTWARE · BUILDS", color: "#6fe5ff", position: [-10, 0.15, -3.0] },
  { id: "experience", title: "ENGINEERING HQ", subtitle: "EXPERIENCE · SKILLS", color: "#a78bfa", position: [0, 0.15, -6.2] },
  { id: "education", title: "THE ACADEMY", subtitle: "EDUCATION · LEARNING", color: "#7ef0c2", position: [10, 0.15, -3.0] },
];

function NeonRing({ color, radius = 1.1 }: { color: string; radius?: number }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <torusGeometry args={[radius, 0.018, 8, 72]} />
      <meshBasicMaterial color={color} transparent opacity={0.8} />
    </mesh>
  );
}



function CampusPath({ position, length, rotation = 0, accent = "#35cfff" }: {
  position: [number, number, number];
  length: number;
  rotation?: number;
  accent?: string;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.65, length]} />
        <meshStandardMaterial color="#111d31" metalness={0.72} roughness={0.42} />
      </mesh>
      {[-0.79, 0.79].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.012, 0]}>
          <planeGeometry args={[0.035, length]} />
          <meshBasicMaterial color={accent} />
        </mesh>
      ))}
      {Array.from({ length: Math.max(2, Math.floor(length / 1.8)) }).map((_, index) => (
        <mesh key={index} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, -length / 2 + 0.9 + index * 1.8]}>
          <planeGeometry args={[0.055, 0.55]} />
          <meshBasicMaterial color="#6688a8" transparent opacity={0.55} />
        </mesh>
      ))}
    </group>
  );
}

function PathLight({ position, color }: {
  position: [number, number, number];
  color: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.12, 0.16, 0.16, 8]} />
        <meshStandardMaterial color="#182c43" metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <sphereGeometry args={[0.075, 12, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <pointLight color={color} intensity={0.65} distance={2.8} decay={2} position={[0, 0.3, 0]} />
    </group>
  );
}

function CampusTree({
  position,
  scale = 1,
  tint = "#173f4b",
}: {
  position: [number, number, number];
  scale?: number;
  tint?: string;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <circleGeometry args={[0.95, 24]} />
        <meshStandardMaterial color="#102b32" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.2, 1.4, 8]} />
        <meshStandardMaterial color="#263746" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.55, 0]} castShadow>
        <coneGeometry args={[0.78, 1.35, 7]} />
        <meshStandardMaterial color={tint} roughness={0.82} />
      </mesh>
      <mesh position={[0, 2.05, 0]} castShadow>
        <coneGeometry args={[0.58, 1.15, 7]} />
        <meshStandardMaterial color="#205666" roughness={0.78} />
      </mesh>
      <mesh position={[0, 2.48, 0]} castShadow>
        <coneGeometry args={[0.36, 0.85, 7]} />
        <meshStandardMaterial color="#28758a" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.9, 0.16]}>
        <boxGeometry args={[0.075, 0.22, 0.035]} />
        <meshBasicMaterial color="#63ddff" />
      </mesh>
    </group>
  );
}

const campusTrees: Array<{
  position: [number, number, number];
  scale: number;
  tint?: string;
}> = [
  { position: [-13.2, 0, -8.5], scale: 1.05 },
  { position: [-14.0, 0, 0.5], scale: 0.85, tint: "#194c50" },
  { position: [-12.5, 0, 7.0], scale: 1.15 },
  { position: [-8.0, 0, 9.0], scale: 0.9, tint: "#194c50" },
  { position: [-4.8, 0, -10.0], scale: 0.8 },
  { position: [4.8, 0, -10.0], scale: 1.0, tint: "#194c50" },
  { position: [8.0, 0, 9.0], scale: 0.9 },
  { position: [12.5, 0, 7.0], scale: 1.1, tint: "#194c50" },
  { position: [14.0, 0, 0.5], scale: 0.85 },
  { position: [13.2, 0, -8.5], scale: 1.05, tint: "#194c50" },
  { position: [-7.5, 0, 16.8], scale: 0.8 },
  { position: [7.5, 0, 16.8], scale: 0.8, tint: "#194c50" },
];

function Building({ zone, onSelect, isActive }: { zone: Zone; onSelect: (id: string) => void; isActive: boolean }) {
  const [hovered, setHovered] = useState(false);
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * (hovered ? 0.16 : 0.035);
  });

  return (
    <group position={zone.position}>
      <group ref={group} scale={1.5}>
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
      {isActive && (
        <Text
          position={[0, 3.45, 0]}
          fontSize={0.16}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.018}
          outlineColor="#061321"
        >
          PRESS E TO INTERACT
        </Text>
      )}
      <Float speed={1.5} floatIntensity={0.12}>
        <Text position={[0, 3.05, 0]} fontSize={0.2} color={hovered ? "#ffffff" : zone.color} anchorX="center" anchorY="middle" outlineWidth={0.012} outlineColor="#07101f">
          {zone.title}
        </Text>
        <Text position={[0, 2.78, 0]} fontSize={0.075} color="#a9bddb" anchorX="center" anchorY="middle">
          {zone.subtitle}
        </Text>
      </Float>
      <group position={[0, 0.03, 0]}>
        <NeonRing color={zone.color} radius={1.62} />
      </group>
      {hovered && <Sparkles count={18} scale={[2, 2, 2]} size={2.5} color={zone.color} />}
    </group>
  );
}



function Avatar({
  onSelect,
  onActiveZoneChange,
}: {
  onSelect: (id: string) => void;
  onActiveZoneChange: (id: string | null) => void;
}) {
  const playerRef = useRef<THREE.Group>(null);
  const pressedKeys = useRef(new Set<string>());
  const armRefs = useRef<(THREE.Group | null)[]>([]);
  const legRefs = useRef<(THREE.Group | null)[]>([]);
  const gaitTime = useRef(0);
  const activeZoneId = useRef<string | null>(null);
  const { gl } = useThree();
  // Mouse-drag orbit values. Zero yaw preserves the original camera angle.
  const cameraYaw = useRef(0);
  const cameraPitch = useRef(0.513);

  useEffect(() => {
    const canvas = gl.domElement;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
      canvas.setPointerCapture?.(event.pointerId);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      const deltaX = event.clientX - lastX;
      const deltaY = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;

      cameraYaw.current -= deltaX * 0.006;
      cameraPitch.current = THREE.MathUtils.clamp(
        cameraPitch.current + deltaY * 0.004,
        0.18,
        1.18
      );
    };

    const stopDragging = (event: PointerEvent) => {
      dragging = false;
      if (canvas.hasPointerCapture?.(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", stopDragging);
    canvas.addEventListener("pointercancel", stopDragging);

    return () => {
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", stopDragging);
      canvas.removeEventListener("pointercancel", stopDragging);
    };
  }, [gl]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowleft", "arrowdown", "arrowright"].includes(key)) {
        event.preventDefault();
        pressedKeys.current.add(key);
      }

      if ((key === "e" || key === "enter") && activeZoneId.current) {
        onSelect(activeZoneId.current);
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
  }, [onSelect]);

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
        -14,
        14
      );
      player.position.z = THREE.MathUtils.clamp(
        player.position.z + direction.y * speed * delta,
        -12,
        20
      );

      const targetRotation = Math.atan2(direction.x, direction.y);
      const angleDifference = Math.atan2(
        Math.sin(targetRotation - player.rotation.y),
        Math.cos(targetRotation - player.rotation.y)
      );
      player.rotation.y += angleDifference * (1 - Math.exp(-12 * delta));

      gaitTime.current += delta * 10;
    }

    // Find the closest building within interaction range.
    const interactionRadius = 4.0;
    let nearbyZone: Zone | null = null;
    let nearestDistance = interactionRadius;

    for (const zone of zones) {
      const buildingPosition = new THREE.Vector3(
        zone.position[0],
        player.position.y,
        zone.position[2]
      );
      const distance = player.position.distanceTo(buildingPosition);

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearbyZone = zone;
      }
    }

    const nextActiveZoneId = nearbyZone?.id ?? null;
    if (nextActiveZoneId !== activeZoneId.current) {
      activeZoneId.current = nextActiveZoneId;
      onActiveZoneChange(nextActiveZoneId);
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
    const cameraDistance = 12.63;
    const horizontalDistance = cameraDistance * Math.cos(cameraPitch.current);
    const cameraOffset = new THREE.Vector3(
      Math.sin(cameraYaw.current) * horizontalDistance,
      Math.sin(cameraPitch.current) * cameraDistance,
      -Math.cos(cameraYaw.current) * horizontalDistance
    );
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
    <group ref={playerRef} position={[0, 0, 14]}>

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





// Decorative pulse at the arrival plaza; it does not affect gameplay.
function PlazaPulse({ position, color = "#35cfff" }: {
  position: [number, number, number]; color?: string;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const ring = ringRef.current;
    if (!ring) return;
    const phase = (clock.elapsedTime * 0.22) % 1;
    ring.scale.setScalar(0.82 + phase * 0.72);
    (ring.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.28;
  });
  return <mesh ref={ringRef} position={position} rotation={[-Math.PI / 2, 0, 0]}>
    <torusGeometry args={[3.15, 0.025, 8, 96]} />
    <meshBasicMaterial color={color} transparent opacity={0.25} />
  </mesh>;
}

// Distant skyline silhouettes add depth beyond the playable campus.
function HorizonStructure({ position, height, width, color }: {
  position: [number, number, number]; height: number; width: number; color: string;
}) {
  const beaconRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!beaconRef.current) return;
    (beaconRef.current.material as THREE.MeshBasicMaterial).opacity =
      0.42 + Math.sin(clock.elapsedTime * 1.15 + position[0]) * 0.16;
  });
  return <group position={position}>
    <mesh position={[0, height / 2, 0]} castShadow>
      <boxGeometry args={[width, height, width * 0.82]} />
      <meshStandardMaterial color="#0b172a" metalness={0.72} roughness={0.48}
        emissive={color} emissiveIntensity={0.14} />
    </mesh>
    {/* Broad illuminated facade helps the tower read against the dark sky. */}
    <mesh position={[0, height * 0.72, width * 0.42 + 0.012]}>
      <planeGeometry args={[width * 0.62, height * 0.72]} />
      <meshBasicMaterial color={color} transparent opacity={0.24} />
    </mesh>

    {/* Individual glowing windows create a visible city-light pattern. */}
    {Array.from({ length: 4 }).map((_, column) =>
      Array.from({ length: Math.max(3, Math.floor(height / 2.1)) }).map((__, row) => (
        <mesh
          key={`${column}-${row}`}
          position={[
            (column - 1.5) * (width * 0.145),
            1.05 + row * 1.55,
            width * 0.42 + 0.035,
          ]}
        >
          <boxGeometry args={[width * 0.075, 0.48, 0.025]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={row % 3 === 0 ? 0.92 : 0.68}
          />
        </mesh>
      ))
    )}

    {/* Thin horizontal bands add a second layer of skyline lighting. */}
    {Array.from({ length: Math.max(2, Math.floor(height / 3.5)) }).map((_, band) => (
      <mesh
        key={`band-${band}`}
        position={[0, 1.7 + band * 3.1, width * 0.42 + 0.045]}
      >
        <boxGeometry args={[width * 0.72, 0.045, 0.025]} />
        <meshBasicMaterial color={color} transparent opacity={0.72} />
      </mesh>
    ))}
    <mesh ref={beaconRef} position={[0, height + 0.22, 0]}>
      <sphereGeometry args={[0.085, 12, 12]} />
      <meshBasicMaterial color={color} transparent opacity={0.5} />
    </mesh>
    <pointLight position={[0, height + 0.25, 0]} color={color} intensity={0.45} distance={5} />
  </group>;
}

// Small animated light columns make the campus perimeter feel inhabited.
function AmbientBeacon({ position, color }: {
  position: [number, number, number]; color: string;
}) {
  const coreRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!coreRef.current) return;
    (coreRef.current.material as THREE.MeshBasicMaterial).opacity =
      0.62 + Math.sin(clock.elapsedTime * 2 + position[0]) * 0.2;
  });
  return <group position={position}>
    <mesh position={[0, 0.55, 0]}>
      <cylinderGeometry args={[0.045, 0.07, 1.1, 8]} />
      <meshStandardMaterial color="#172a40" metalness={0.8} roughness={0.3} />
    </mesh>
    <mesh ref={coreRef} position={[0, 1.12, 0]}>
      <sphereGeometry args={[0.11, 14, 14]} />
      <meshBasicMaterial color={color} transparent opacity={0.7} />
    </mesh>
    <pointLight position={[0, 1.1, 0]} color={color} intensity={0.55} distance={4} />
  </group>;
}

function WorldScene({ onSelect }: { onSelect: (id: string) => void }) {
  const floor = useMemo(() => new THREE.PlaneGeometry(200, 200), []);
  const [activeZoneId, setActiveZoneId] = useState<string | null>(null);
  // Camera remains stable while the first movement controller is tested.
  return (
    <>
      <color attach="background" args={["#050a16"]} />
      <fog attach="fog" args={["#050a16", 22, 55]} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[5, 9, 5]} intensity={1.8} color="#c8e4ff" />
      <pointLight position={[-5, 4, -4]} intensity={22} distance={16} color="#397cff" />
      <pointLight position={[5, 3, -2]} intensity={16} distance={12} color="#a56bff" />
      <mesh geometry={floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]}>
        <meshStandardMaterial color="#080f20" metalness={0.45} roughness={0.7} />
      </mesh>

      {/* Open arrival plaza and long promenade into the campus */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.025, 13.2]} receiveShadow>
        <circleGeometry args={[5.2, 64]} />
        <meshStandardMaterial color="#111d31" metalness={0.68} roughness={0.48} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.008, 13.2]}>
        <torusGeometry args={[4.7, 0.035, 8, 96]} />
        <meshBasicMaterial color="#35cfff" />
      </mesh>
      {/* One continuous route: arrival plaza -> promenade -> cross-campus walk -> entrances. */}
      <CampusPath position={[0, -0.035, 4.6]} length={14.0} accent="#35cfff" />
      <CampusPath position={[0, -0.03, -2.4]} length={20.5} rotation={Math.PI / 2} accent="#a78bfa" />

      {/* Short entrance spurs meet paved landings at the two outer buildings. */}
      <CampusPath position={[-10, -0.03, -1.825]} length={1.15} accent="#35cfff" />
      <CampusPath position={[10, -0.03, -1.825]} length={1.15} accent="#35cfff" />

      {/* Engineering HQ gets its own direct connector from the central walkway. */}
      <CampusPath position={[0, -0.03, -3.75]} length={2.7} accent="#35cfff" />

      {/* Paved entrance landings bridge the final few feet to each building facade. */}
      {[-10, 0, 10].map((x) => (
        <group key={`entrance-landing-${x}`} position={[x, -0.018, x === 0 ? -5.35 : -1.15]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[2.8, 1.35]} />
            <meshStandardMaterial color="#15263d" metalness={0.68} roughness={0.46} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
            <planeGeometry args={[2.55, 0.035]} />
            <meshBasicMaterial color={x === 0 ? "#a78bfa" : "#35cfff"} />
          </mesh>
        </group>
      ))}

      <PathLight position={[-3.4, 0, 8.5]} color="#35cfff" />
      <PathLight position={[3.4, 0, 8.5]} color="#35cfff" />
      <PathLight position={[-3.4, 0, 3.8]} color="#a78bfa" />
      <PathLight position={[3.4, 0, 3.8]} color="#a78bfa" />
      <PathLight position={[-7.5, 0, -2.4]} color="#35cfff" />
      <PathLight position={[7.5, 0, -2.4]} color="#35cfff" />
      <PathLight position={[0, 0, -3.75]} color="#a78bfa" />

      {campusTrees.map((tree, index) => (
        <CampusTree
          key={index}
          position={tree.position}
          scale={tree.scale}
          tint={tree.tint}
        />
      ))}
      <gridHelper args={[64, 64, "#1a4970", "#10233d"]} position={[0, -0.055, 2]} />
      <Stars radius={70} depth={45} count={1800} factor={3} saturation={0.4} fade speed={0.35} />
      <Sparkles count={90} scale={[18, 8, 18]} size={1.7} speed={0.25} color="#7bdcff" />

      {/* Gentle energy pulse at the arrival plaza. */}
      <PlazaPulse position={[0, 0.015, 13.2]} />

      {/* Distant structures sit beyond the playable campus as a soft skyline. */}
      <HorizonStructure position={[-22, 0, -24]} height={10.5} width={3.5} color="#3298c8" />
      <HorizonStructure position={[-16, 0, -29]} height={14.5} width={3.8} color="#477bd1" />
      <HorizonStructure position={[18, 0, -27]} height={12.5} width={3.7} color="#9870d8" />
      <HorizonStructure position={[25, 0, -20]} height={9.5} width={3.1} color="#3298c8" />
      <HorizonStructure position={[-27, 0, 7]} height={8.5} width={3.0} color="#328da2" />
      <HorizonStructure position={[28, 0, 9]} height={9.5} width={3.2} color="#806bc5" />

      {/* Perimeter beacons provide subtle animated points of light. */}
      <AmbientBeacon position={[-13.8, 0, -13]} color="#35cfff" />
      <AmbientBeacon position={[13.8, 0, -13]} color="#a78bfa" />
      <AmbientBeacon position={[-14.5, 0, 11]} color="#7ef0c2" />
      <AmbientBeacon position={[14.5, 0, 11]} color="#35cfff" />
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
      {zones.map((zone) => (
        <Building
          key={zone.id}
          zone={zone}
          onSelect={onSelect}
          isActive={activeZoneId === zone.id}
        />
      ))}
      <Avatar onSelect={onSelect} onActiveZoneChange={setActiveZoneId} />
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
      <Canvas camera={{ position: [0, 6.2, 3], fov: 58 }} dpr={[1, 1.6]} gl={{ antialias: true, alpha: false }}>
        <Suspense fallback={null}>
          <WorldScene onSelect={onSelect} />
        </Suspense>
      </Canvas>
    </div>
  );
}
