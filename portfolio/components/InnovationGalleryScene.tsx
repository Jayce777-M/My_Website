"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Stars, Text, Sparkles } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

type ExhibitId = "caltrack" | "meccafix";

const exhibitInfo: Record<ExhibitId, { title: string; subtitle: string; description: string; features: string[]; stack: string[]; color: string; link: string }> = {
  caltrack: {
    title: "CALTRACK",
    subtitle: "DAILY NUTRITION TRACKING",
    description: "An Android calorie-tracking application created for a University of North Georgia computer science project. Users can create daily food logs and track their calorie, protein, and fat totals against personal nutrition goals.",
    features: ["Daily food logs", "Calorie totals and goals", "Protein and fat tracking"],
    stack: ["Android", "Java", "Gradle", "AndroidX", "Room"],
    color: "#28dfff",
    link: "https://github.com/almanzarsaul/caltrack",
  },
  meccafix: {
    title: "MECCAFIX",
    subtitle: "AI-ASSISTED VEHICLE DIAGNOSTICS",
    description: "An AI-assisted automotive diagnostics app concept designed to help drivers understand potential vehicle issues using text, images, and voice input.",
    features: ["Text-based diagnosis", "Image-assisted diagnosis", "Voice input and transcription", "Vehicle-aware diagnosis history"],
    stack: ["React Native", "Expo", "JavaScript", "OpenAI API", "ML Kit"],
    color: "#a78bfa",
    link: "https://github.com/Jayce777-M",
  },
};

function GalleryWorld({ onInteract, onNearby, interactionEnabled }: { onInteract:(id:ExhibitId)=>void; onNearby:(id:ExhibitId|null)=>void; interactionEnabled:boolean }) {
  const player = useRef<THREE.Group>(null);
  const keys = useRef(new Set<string>());
  const arms = useRef<(THREE.Group | null)[]>([]);
  const legs = useRef<(THREE.Group | null)[]>([]);
  const gait = useRef(0);
  const nearbyRef = useRef<ExhibitId|null>(null);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(k)) {
        e.preventDefault(); keys.current.add(k);
      }
      if ((k === "e" || k === "enter") && !e.repeat && interactionEnabled) {
        const position = player.current?.position;
        if (!position) return;
        const caltrackDistance = Math.hypot(position.x - (-5.4), position.z - (-1));
        const meccafixDistance = Math.hypot(position.x - 5.4, position.z - (-1));
        const interactionRange = 3.8;
        if (caltrackDistance <= interactionRange || meccafixDistance <= interactionRange) {
          e.preventDefault();
          onInteract(caltrackDistance <= meccafixDistance ? "caltrack" : "meccafix");
        }
      }
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    const clear = () => keys.current.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, [onInteract, interactionEnabled]);

  useFrame(({ camera }, delta) => {
    const astronaut = player.current;
    if (!astronaut) return;
    const k = keys.current;
    const forward = (k.has("w") || k.has("arrowup") ? 1 : 0) - (k.has("s") || k.has("arrowdown") ? 1 : 0);
    const sideways = (k.has("d") || k.has("arrowright") ? 1 : 0) - (k.has("a") || k.has("arrowleft") ? 1 : 0);
    const moving = forward !== 0 || sideways !== 0;
    const caltrackDistance = Math.hypot(astronaut.position.x - (-5.4), astronaut.position.z - (-1));
    const meccafixDistance = Math.hypot(astronaut.position.x - 5.4, astronaut.position.z - (-1));
    const nextNearby: ExhibitId|null = Math.min(caltrackDistance, meccafixDistance) <= 3.8
      ? (caltrackDistance <= meccafixDistance ? "caltrack" : "meccafix") : null;
    if (nearbyRef.current !== nextNearby) {
      nearbyRef.current = nextNearby;
      onNearby(nextNearby);
    }
    if (moving) {
      const direction = new THREE.Vector3(sideways, 0, -forward).normalize();
      astronaut.position.x = THREE.MathUtils.clamp(astronaut.position.x + direction.x * 3.2 * delta, -8, 8);
      astronaut.position.z = THREE.MathUtils.clamp(astronaut.position.z + direction.z * 3.2 * delta, -6, 6);
      const angle = Math.atan2(direction.x, direction.z);
      const diff = Math.atan2(Math.sin(angle - astronaut.rotation.y), Math.cos(angle - astronaut.rotation.y));
      astronaut.rotation.y += diff * (1 - Math.exp(-12 * delta));
      gait.current += delta * 10;
    }
    const swing = moving ? Math.sin(gait.current) * 0.48 : 0;
    arms.current.forEach((arm, i) => { if (arm) arm.rotation.x = THREE.MathUtils.damp(arm.rotation.x, swing * (i === 0 ? 1 : -1) * 0.75, 14, delta); });
    legs.current.forEach((leg, i) => { if (leg) leg.rotation.x = THREE.MathUtils.damp(leg.rotation.x, swing * (i === 0 ? -1 : 1), 14, delta); });
    const target = astronaut.position.clone().add(new THREE.Vector3(0, 1.05, 0));
    const desired = astronaut.position.clone().add(new THREE.Vector3(0, 3.1, 7.2));
    camera.position.lerp(desired, 1 - Math.exp(-5 * delta));
    camera.lookAt(target);
  });

  const armor = "#18334d", armorLight = "#31536f", metal = "#8297a9", cyan = "#00d9ff", dark = "#071522";
  return <group ref={player} position={[0,0,4.5]}>
    {/* Familiar NovaDrive-era astronaut suit: backpack, plated torso, visor and articulated limbs. */}
    <mesh position={[0,1.25,-0.34]} castShadow><boxGeometry args={[0.52,0.82,0.28]}/><meshStandardMaterial color={dark} metalness={0.85} roughness={0.3}/></mesh>
    {[-1,1].map(side=><mesh key={side} position={[side*0.3,1.25,-0.3]}><boxGeometry args={[0.12,0.52,0.22]}/><meshStandardMaterial color={armorLight} metalness={0.8}/></mesh>)}
    <mesh position={[0,1.3,-0.5]}><boxGeometry args={[0.2,0.48,0.04]}/><meshBasicMaterial color={cyan}/></mesh>
    <mesh position={[0,1.15,0]} castShadow><boxGeometry args={[0.76,0.88,0.43]}/><meshStandardMaterial color={armor} metalness={0.75} roughness={0.35}/></mesh>
    <mesh position={[0,1.35,0.225]}><boxGeometry args={[0.5,0.38,0.055]}/><meshStandardMaterial color={armorLight} metalness={0.8}/></mesh>
    <mesh position={[0,1.36,0.26]}><boxGeometry args={[0.25,0.12,0.025]}/><meshBasicMaterial color={cyan}/></mesh>
    <mesh position={[0,0.96,0.23]}><boxGeometry args={[0.38,0.08,0.04]}/><meshStandardMaterial color={metal} metalness={0.9}/></mesh>
    <mesh position={[0,1.64,0]}><cylinderGeometry args={[0.2,0.22,0.12,24]}/><meshStandardMaterial color={metal} metalness={0.9}/></mesh>
    <mesh position={[0,1.91,0]} castShadow><sphereGeometry args={[0.29,32,32]}/><meshStandardMaterial color="#54738a" metalness={0.85} roughness={0.22}/></mesh>
    <mesh position={[0,1.92,0.255]} scale={[1,0.48,0.3]}><sphereGeometry args={[0.245,32,24]}/><meshStandardMaterial color="#061321" metalness={0.95} roughness={0.12} emissive="#003b55" emissiveIntensity={0.7}/></mesh>
    <mesh position={[0,2.015,0.33]}><boxGeometry args={[0.35,0.018,0.015]}/><meshBasicMaterial color={cyan}/></mesh>
    {[-1,1].map(side=><mesh key={side} position={[side*0.29,1.9,0]}><cylinderGeometry args={[0.09,0.09,0.1,20]}/><meshStandardMaterial color={metal} metalness={0.9}/></mesh>)}
    {[-1,1].map((side,i)=><group key={side} ref={node=>{arms.current[i]=node;}} position={[side*0.45,1.48,0]}>
      <mesh position={[0,-0.33,0]}><cylinderGeometry args={[0.12,0.105,0.42,20]}/><meshStandardMaterial color={armor} metalness={0.75}/></mesh>
      <mesh position={[0,-0.57,0]}><sphereGeometry args={[0.12,16,16]}/><meshStandardMaterial color={metal} metalness={0.9}/></mesh>
      <mesh position={[0,-0.75,0]}><cylinderGeometry args={[0.105,0.09,0.32,20]}/><meshStandardMaterial color={armorLight} metalness={0.8}/></mesh>
      <mesh position={[0,-0.96,0.02]}><sphereGeometry args={[0.12,20,20]}/><meshStandardMaterial color={dark} metalness={0.6}/></mesh>
    </group>)}
    <mesh position={[0,0.69,0]}><boxGeometry args={[0.55,0.18,0.4]}/><meshStandardMaterial color={metal} metalness={0.85}/></mesh>
    {[-1,1].map((side,i)=><group key={side} ref={node=>{legs.current[i]=node;}} position={[side*0.19,0.7,0]}>
      <mesh position={[0,-0.3,0]}><cylinderGeometry args={[0.15,0.125,0.62,20]}/><meshStandardMaterial color={armor} metalness={0.75}/></mesh>
      <mesh position={[0,-0.5,0.1]}><boxGeometry args={[0.22,0.19,0.12]}/><meshStandardMaterial color={metal} metalness={0.9}/></mesh>
      <mesh position={[0,-0.63,0]}><cylinderGeometry args={[0.12,0.12,0.25,20]}/><meshStandardMaterial color={armorLight} metalness={0.8}/></mesh>
      <mesh position={[0,-0.735,0.1]}><boxGeometry args={[0.25,0.13,0.4]}/><meshStandardMaterial color={dark} metalness={0.8}/></mesh>
    </group>)}
    <pointLight color={cyan} intensity={2} distance={2.5} position={[0,1.3,0.65]}/>
  </group>;
}


function CalTrackHologram() {
  const group = useRef<THREE.Group>(null);
  const scan = useRef<THREE.Mesh>(null);
  useFrame(({clock}, delta) => {
    const t = clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y = Math.sin(t * 0.35) * 0.08;
      group.current.position.y = 1.52 + Math.sin(t * 1.1) * 0.045;
    }
    if (scan.current) scan.current.position.y = -0.42 + ((t * 0.55) % 0.84);
  });
  const barHeights = [0.24, 0.43, 0.31, 0.58, 0.48, 0.7, 0.56];
  return <group ref={group} position={[0,1.52,0]}>
    {/* A readable nutrition console: dashboard, macro bars, food sample and scan halo. */}
    <mesh position={[0,0.02,0]}><boxGeometry args={[1.72,0.94,0.12]}/><meshBasicMaterial color="#0b6f91" wireframe transparent opacity={0.8}/></mesh>
    <mesh position={[0,0.02,0.075]}><planeGeometry args={[1.58,0.8]}/><meshBasicMaterial color="#06263a" transparent opacity={0.78}/></mesh>
    <Text position={[-0.68,0.31,0.09]} fontSize={0.105} color="#a9f5ff" anchorX="left">DAILY INTAKE</Text>
    <Text position={[-0.68,0.08,0.095]} fontSize={0.19} color="#f2ffff" anchorX="left">1,840</Text>
    <Text position={[-0.68,-0.12,0.095]} fontSize={0.075} color="#7bdcf1" anchorX="left">KCAL / 2,200 GOAL</Text>
    {barHeights.map((h,i)=><group key={i} position={[-0.55+i*0.18,-0.34,0.11]}>
      <mesh position={[0,h/2,0]}><boxGeometry args={[0.085,h,0.025]}/><meshBasicMaterial color={i===5?"#b5ffcf":"#28dfff"}/></mesh>
    </group>)}
    <mesh position={[0.48,0.12,0.13]}><circleGeometry args={[0.22,40]}/><meshBasicMaterial color="#28dfff" transparent opacity={0.13}/></mesh>
    <mesh position={[0.48,0.12,0.15]}><ringGeometry args={[0.145,0.18,40]}/><meshBasicMaterial color="#8bffcf"/></mesh>
    <Text position={[0.48,0.1,0.17]} fontSize={0.095} color="#dffff2" anchorX="center">84%</Text>
    <Text position={[0.48,-0.19,0.15]} fontSize={0.065} color="#8ce8f8" anchorX="center">GOAL</Text>
    {/* Floating food sample with leaf garnish */}
    <group position={[1.52,0.62,0.05]} scale={0.58}>
      <mesh rotation={[0.12,0.2,0]}><sphereGeometry args={[0.31,24,18]}/><meshPhysicalMaterial color="#65e8bd" emissive="#087d72" emissiveIntensity={0.65} transparent opacity={0.62}/></mesh>
      <mesh position={[-0.1,0.24,0.04]} rotation={[0,0,-0.55]}><sphereGeometry args={[0.11,12,10]}/><meshBasicMaterial color="#b5ff9e"/></mesh>
      <mesh position={[0.12,0.2,0.04]} rotation={[0,0,0.5]}><sphereGeometry args={[0.09,12,10]}/><meshBasicMaterial color="#eaffb0"/></mesh>
      <mesh position={[0,-0.42,0]}><torusGeometry args={[0.39,0.012,8,48]}/><meshBasicMaterial color="#8bffcf" transparent opacity={0.72}/></mesh>
    </group>
    <mesh ref={scan} position={[0,-0.42,0.2]}><boxGeometry args={[1.5,0.018,0.012]}/><meshBasicMaterial color="#a8ffdb" transparent opacity={0.9}/></mesh>
    <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[1.12,0.012,8,64]}/><meshBasicMaterial color="#28dfff" transparent opacity={0.72}/></mesh>
    <mesh rotation={[Math.PI/2,0.55,0]}><torusGeometry args={[1.28,0.008,8,64]}/><meshBasicMaterial color="#9affd2" transparent opacity={0.38}/></mesh>
    <pointLight position={[0,0.5,0.5]} color="#28dfff" intensity={2.1} distance={3.5}/>
  </group>;
}

function MeccaFixHologram() {
  const group = useRef<THREE.Group>(null);
  const scan = useRef<THREE.Mesh>(null);
  useFrame(({clock}) => {
    const t = clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y = Math.sin(t * 0.24) * 0.055;
      group.current.position.y = 1.48 + Math.sin(t * 1.0) * 0.035;
    }
    if (scan.current) scan.current.position.y = -0.18 + ((t * 0.55) % 0.42);
  });

  // Low, wide sports-sedan silhouette. The vehicle's nose faces +Z.
  const wheelPositions: [number,number,number][] = [
    [-0.43,-0.18,0.48], [0.43,-0.18,0.48],
    [-0.43,-0.18,-0.48], [0.43,-0.18,-0.48],
  ];

  return <group ref={group} position={[0,1.48,0]}>
    {/* Sculpted-looking low body: separate hood, cabin and rear deck create a sedan profile. */}
    <mesh position={[0,-0.045,0]} scale={[1,1,1]}>
      <boxGeometry args={[0.88,0.24,1.62]}/>
      <meshPhysicalMaterial color="#7f72d8" metalness={0.55} roughness={0.24} transparent opacity={0.72} emissive="#352b83" emissiveIntensity={0.35}/>
    </mesh>
    <mesh position={[0,0.055,0.53]}>
      <boxGeometry args={[0.82,0.18,0.48]}/>
      <meshPhysicalMaterial color="#9d94ef" metalness={0.48} roughness={0.26} transparent opacity={0.78} emissive="#4034a0" emissiveIntensity={0.28}/>
    </mesh>
    <mesh position={[0,0.055,-0.55]}>
      <boxGeometry args={[0.82,0.17,0.42]}/>
      <meshPhysicalMaterial color="#766bd0" metalness={0.5} roughness={0.28} transparent opacity={0.72} emissive="#30266f" emissiveIntensity={0.25}/>
    </mesh>

    {/* Tapered cabin and roof, kept low to avoid a van-like silhouette. */}
    <mesh position={[0,0.235,-0.015]} rotation={[0.055,0,0]}>
      <boxGeometry args={[0.66,0.32,0.78]}/>
      <meshPhysicalMaterial color="#b9dfff" metalness={0.35} roughness={0.18} transparent opacity={0.24} emissive="#527bca" emissiveIntensity={0.28}/>
    </mesh>
    <mesh position={[0,0.405,-0.045]}>
      <boxGeometry args={[0.59,0.045,0.62]}/>
      <meshBasicMaterial color="#b8eaff" transparent opacity={0.62}/>
    </mesh>
    {/* Windshield and rear glass are distinct sloped translucent planes. */}
    <mesh position={[0,0.245,0.385]} rotation={[-0.42,0,0]}>
      <planeGeometry args={[0.58,0.28]}/>
      <meshBasicMaterial color="#b9f5ff" transparent opacity={0.42} side={THREE.DoubleSide}/>
    </mesh>
    <mesh position={[0,0.245,-0.405]} rotation={[0.42,Math.PI,0]}>
      <planeGeometry args={[0.56,0.25]}/>
      <meshBasicMaterial color="#a9c9ff" transparent opacity={0.36} side={THREE.DoubleSide}/>
    </mesh>
    {/* Side window highlights. */}
    {[-1,1].map(side=><group key={`windows-${side}`}>
      <mesh position={[side*0.337,0.245,-0.02]} rotation={[0,side*Math.PI/2,0]}>
        <planeGeometry args={[0.62,0.22]}/>
        <meshBasicMaterial color="#a9eaff" transparent opacity={0.32} side={THREE.DoubleSide}/>
      </mesh>
      <mesh position={[side*0.45,-0.015,0]}><boxGeometry args={[0.025,0.045,1.18]}/><meshBasicMaterial color="#d6d2ff" transparent opacity={0.75}/></mesh>
    </group>)}

    {/* Four rubber tyres with luminous alloy hubs. */}
    {wheelPositions.map((pos,i)=><group key={i} position={pos}>
      <mesh rotation={[0,0,Math.PI/2]}>
        <cylinderGeometry args={[0.155,0.155,0.105,24]}/>
        <meshStandardMaterial color="#101b2d" metalness={0.35} roughness={0.55}/>
      </mesh>
      <mesh position={[Math.sign(pos[0])*0.058,0,0]} rotation={[0,0,Math.PI/2]}>
        <cylinderGeometry args={[0.085,0.085,0.012,20]}/>
        <meshBasicMaterial color="#b8f7ff"/>
      </mesh>
      <mesh position={[Math.sign(pos[0])*0.067,0,0]} rotation={[0,0,Math.PI/2]}>
        <torusGeometry args={[0.112,0.012,8,24]}/>
        <meshBasicMaterial color="#9b8bff"/>
      </mesh>
    </group>)}

    {/* Front fascia, headlights, rear light bar and subtle side trim. */}
    <mesh position={[0,-0.055,0.835]}><boxGeometry args={[0.42,0.075,0.025]}/><meshBasicMaterial color="#172b4c"/></mesh>
    {[-1,1].map(side=><mesh key={`head-${side}`} position={[side*0.29,0.045,0.824]}>
      <boxGeometry args={[0.16,0.055,0.035]}/>
      <meshBasicMaterial color="#9eeaff" transparent opacity={0.72}/>
    </mesh>)}
    <mesh position={[0,0.015,-0.825]}><boxGeometry args={[0.56,0.055,0.025]}/><meshBasicMaterial color="#ff789f"/></mesh>
    {[-1,1].map(side=><mesh key={`side-light-${side}`} position={[side*0.446,0.08,0.35]}>
      <boxGeometry args={[0.025,0.035,0.22]}/>
      <meshBasicMaterial color="#8beeff"/>
    </mesh>)}

    {/* A restrained scan plane and two fine diagnostic arcs, behind the car. */}
    <mesh ref={scan} position={[0,-0.18,0]} rotation={[0,0,0]}>
      <boxGeometry args={[0.96,0.012,1.68]}/>
      <meshBasicMaterial color="#c7aaff" transparent opacity={0.16}/>
    </mesh>
    <mesh position={[0,-0.29,0]} rotation={[Math.PI/2,0,0]}>
      <torusGeometry args={[0.88,0.009,8,64]}/>
      <meshBasicMaterial color="#a78bfa" transparent opacity={0.42}/>
    </mesh>
    <mesh position={[0,0.02,-0.04]} rotation={[Math.PI/2,0.42,0]}>
      <torusGeometry args={[1.02,0.007,8,64]}/>
      <meshBasicMaterial color="#6f8dff" transparent opacity={0.24}/>
    </mesh>
    <pointLight position={[0,0.32,0.62]} color="#a78bfa" intensity={0.65} distance={3.2}/>
  </group>;
}

function Exhibit({ position, title, subtitle, color, onSelect, nearby }: {
  position:[number,number,number]; title:string; subtitle:string; color:string; onSelect:()=>void; nearby:boolean;
}) {
  const baseRing = useRef<THREE.Mesh>(null);
  const pulseRing = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  useFrame(({clock}, delta) => {
    const t = clock.elapsedTime;
    if (baseRing.current) {
      const material = baseRing.current.material as THREE.MeshBasicMaterial;
      material.opacity = nearby ? 0.9 : 0.62 + Math.sin(t * 1.8) * 0.12;
    }
    if (pulseRing.current) {
      const pulse = (Math.sin(t * 2.8) + 1) / 2;
      const scale = nearby ? 1.08 + pulse * 0.22 : 1 + pulse * 0.05;
      pulseRing.current.scale.setScalar(scale);
      (pulseRing.current.material as THREE.MeshBasicMaterial).opacity = nearby ? 0.5 + pulse * 0.35 : 0.12;
    }
  });
  return <group position={position} onClick={(event)=>{event.stopPropagation();onSelect();}} onPointerOver={()=>setHovered(true)} onPointerOut={()=>setHovered(false)}>
    <mesh position={[0,0.08,0]}>
      <cylinderGeometry args={[1.05,1.2,0.16,48]}/>
      <meshStandardMaterial color="#122a40" metalness={0.8}/>
    </mesh>
    <mesh ref={baseRing} position={[0,0.18,0]}>
      <torusGeometry args={[0.92,0.025,8,64]}/>
      <meshBasicMaterial color={color} transparent opacity={0.7}/>
    </mesh>
    <mesh ref={pulseRing} position={[0,0.2,0]}>
      <torusGeometry args={[1.13,0.018,8,64]}/>
      <meshBasicMaterial color={color} transparent opacity={0.12}/>
    </mesh>
    <Float speed={1.1} floatIntensity={0.12}>
      {title === "CALTRACK" ? <CalTrackHologram/> : <MeccaFixHologram/>}
    </Float>
    <Text position={[0,2.55,0]} fontSize={0.28} color="#eafaff" anchorX="center">{title}</Text>
    <Text position={[0,2.18,0]} fontSize={0.12} color="#9cc9dc" anchorX="center">{subtitle}</Text>
    <Text position={[0,0.78,0]} fontSize={0.09} color={color} anchorX="center">{title === "CALTRACK" ? "NUTRITION DATA CORE" : "VEHICLE SCAN SYSTEM"}</Text>
    <Text position={[0,0.52,0]} fontSize={0.105} color={hovered || nearby ? "#ffffff" : color} anchorX="center">{nearby ? "PRESS E / ENTER" : "CLICK TO EXPLORE"}</Text>
    <pointLight position={[0,1.2,0]} color={color} intensity={nearby ? 3.2 : hovered ? 1.8 : 1.1} distance={nearby ? 6 : 4}/>
  </group>;
}

function LoadingExhibit() {
  const ring = useRef<THREE.Mesh>(null);
  useFrame(({clock}) => {
    if (ring.current) {
      ring.current.rotation.z = -clock.elapsedTime * 0.8;
      ring.current.rotation.x = Math.sin(clock.elapsedTime * 0.45) * 0.18;
    }
  });
  return <group position={[0,0,-4.5]}>
    <mesh position={[0,0.08,0]}>
      <cylinderGeometry args={[1.05,1.2,0.16,48]}/>
      <meshStandardMaterial color="#122a40" metalness={0.8}/>
    </mesh>
    <mesh position={[0,0.18,0]}>
      <torusGeometry args={[0.92,0.025,8,64]}/>
      <meshBasicMaterial color="#f6b85b"/>
    </mesh>
    <Float speed={0.8} floatIntensity={0.12}>
      <group position={[0,1.45,0]}>
        <mesh ref={ring}>
          <torusGeometry args={[0.58,0.045,10,64,Math.PI*1.65]}/>
          <meshBasicMaterial color="#f6b85b"/>
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.28,1]}/>
          <meshBasicMaterial color="#f6b85b" wireframe transparent opacity={0.45}/>
        </mesh>
      </group>
    </Float>
    <Text position={[0,2.55,0]} fontSize={0.27} color="#fff0d4" anchorX="center">NEXT PROJECT</Text>
    <Text position={[0,2.18,0]} fontSize={0.14} color="#f6b85b" anchorX="center">LOADING...</Text>
    <Text position={[0,0.52,0]} fontSize={0.105} color="#c9a875" anchorX="center">SOMETHING NEW IS IN THE WORKS</Text>
    <pointLight position={[0,1.2,0]} color="#f6b85b" intensity={1.25} distance={4}/>
  </group>;
}

function GalleryArchitecture({onSelect, nearby}: {onSelect:(id:ExhibitId)=>void; nearby:ExhibitId|null}) {
  return <>
    <color attach="background" args={["#030916"]}/>
    <fog attach="fog" args={["#061426",10,29]}/>
    <ambientLight intensity={0.48}/>
    <hemisphereLight args={["#8bdfff", "#07101f", 0.72]}/>
    <directionalLight position={[2,9,5]} intensity={1.15} color="#d5efff"/>
    <pointLight position={[0,5.5,-2]} color="#168dff" intensity={18} distance={18}/>
    <pointLight position={[-7,3.8,1]} color="#18cfff" intensity={8} distance={11}/>
    <pointLight position={[7,3.8,1]} color="#9b6cff" intensity={4.8} distance={11}/>
    <pointLight position={[0,5.8,5]} color="#286bff" intensity={5} distance={12}/>
    <mesh position={[0,-0.18,0]} receiveShadow>
      <boxGeometry args={[19,0.35,15]}/>
      <meshStandardMaterial color="#101d30" metalness={0.72}/>
    </mesh>
    <mesh position={[0,7.2,0]}>
      <boxGeometry args={[19,0.3,15]}/>
      <meshStandardMaterial color="#14263a" metalness={0.7}/>
    </mesh>
    {[-9.35,9.35].map(x=><mesh key={x} position={[x,3.5,0]}>
      <boxGeometry args={[0.3,7.2,15]}/>
      <meshStandardMaterial color="#172b40" metalness={0.78}/>
    </mesh>)}
    <mesh position={[0,3.5,-7.35]}>
      <boxGeometry args={[19,7.2,0.3]}/>
      <meshStandardMaterial color="#172b40" metalness={0.78}/>
    </mesh>
    {[-7.6,7.6].map(x=><mesh key={x} position={[x,3.5,7.35]}>
      <boxGeometry args={[3.5,7.2,0.3]}/>
      <meshStandardMaterial color="#172b40" metalness={0.78}/>
    </mesh>)}
    {[-6,-3,0,3,6].map(x=><mesh key={x} position={[x,7.02,0]}>
      <boxGeometry args={[0.055,0.04,13.8]}/>
      <meshBasicMaterial color="#3bdcff"/>
    </mesh>)}
    <gridHelper args={[18,36,"#17658b","#102b45"]} position={[0,0.015,0]}/>
    <Stars radius={42} depth={25} count={900} factor={2.2} saturation={0.55} fade speed={0.18}/>
    <Sparkles count={150} scale={[17,6.2,13]} size={2.1} speed={0.28} opacity={0.62} color="#8beaff"/>
    <Sparkles count={55} scale={[15,5.5,12]} size={3.2} speed={0.12} opacity={0.35} color="#a78bfa"/>
    {[-8.7,8.7].map(x=><mesh key={`floor-rail-${x}`} position={[x,0.025,0]}><boxGeometry args={[0.055,0.035,13.8]}/><meshBasicMaterial color={x<0?"#28dfff":"#a78bfa"}/></mesh>)}
    {[-5.5,-2.7,0,2.7,5.5].map(z=><mesh key={`ceiling-panel-${z}`} position={[0,6.88,z]}><boxGeometry args={[16.8,0.035,0.045]}/><meshBasicMaterial color="#2c9fc8" transparent opacity={0.72}/></mesh>)}
    {[-8.9,8.9].map((x,i)=><group key={`wall-lights-${x}`} position={[x,0,0]}>{[-5,-2.5,0,2.5,5].map(z=><mesh key={z} position={[0,3.5,z]}><boxGeometry args={[0.045,5.4,0.06]}/><meshBasicMaterial color={i===0?"#28dfff":"#a78bfa"} transparent opacity={0.72}/></mesh>)}</group>)}
    <Text position={[0,5.95,-7.08]} fontSize={0.48} color="#a7edff" anchorX="center">INNOVATION GALLERY</Text>
    <Text position={[0,5.42,-7.06]} fontSize={0.16} color="#83aabd" anchorX="center">IDEAS ENGINEERED INTO REALITY</Text>
    <Exhibit position={[-5.4,0,-1]} title="CALTRACK" subtitle="DAILY NUTRITION TRACKING" color="#28dfff" nearby={nearby === "caltrack"} onSelect={()=>onSelect("caltrack")}/>
    <Exhibit position={[5.4,0,-1]} title="MECCAFIX" subtitle="SMART VEHICLE DIAGNOSTICS" color="#a78bfa" nearby={nearby === "meccafix"} onSelect={()=>onSelect("meccafix")}/>
    <LoadingExhibit/>
    <Float speed={0.7} rotationIntensity={0.08} floatIntensity={0.12}>
      <group position={[0,3.78,-2.5]} scale={0.62}>
        <mesh><icosahedronGeometry args={[1.45,2]}/><meshBasicMaterial color="#39dfff" wireframe transparent opacity={0.85}/></mesh>
        <mesh><sphereGeometry args={[0.88,28,20]}/><meshPhysicalMaterial color="#167ca5" emissive="#087fae" emissiveIntensity={0.9} transparent opacity={0.3}/></mesh>
        <pointLight color="#27dfff" intensity={3.2} distance={8}/>
      </group>
    </Float>
    <Text position={[0,1.05,1.5]} fontSize={0.18} color="#c2e8f4" anchorX="center">W A S D / ARROW KEYS TO EXPLORE</Text>
  </>;
}

export default function InnovationGalleryScene({onExit}:{onExit:()=>void}) {
  const [selected, setSelected] = useState<ExhibitId|null>(null);
  const [nearby, setNearby] = useState<ExhibitId|null>(null);
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (selected) setSelected(null);
        else onExit();
      }
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [onExit, selected]);

  const info = selected ? exhibitInfo[selected] : null;

  return <div style={{position:"absolute",inset:0,zIndex:30,background:"#030916"}}>
    <Canvas style={{position:"absolute",inset:0,zIndex:0}} camera={{position:[0,3.1,9.5],fov:58}} shadows dpr={[1,1.5]}>
      <GalleryArchitecture onSelect={setSelected} nearby={nearby}/>
      <GalleryWorld onInteract={setSelected} onNearby={setNearby} interactionEnabled={selected === null}/>
    </Canvas>
    <div style={{position:"absolute",left:22,top:22,zIndex:100,pointerEvents:"none",color:"#b9efff",fontFamily:"monospace",fontSize:12,padding:"10px 14px",border:"1px solid rgba(80,220,255,.45)",background:"rgba(3,12,25,.82)",borderRadius:8}}>
      ZONE 01 / INNOVATION GALLERY
    </div>
    <button
      type="button"
      onPointerDown={(event)=>event.stopPropagation()}
      onClick={(event)=>{event.preventDefault();event.stopPropagation();onExit();}}
      style={{position:"absolute",right:22,top:20,zIndex:200,pointerEvents:"auto",cursor:"pointer",color:"#e8faff",background:"#071b30",border:"2px solid #50dcff",borderRadius:8,padding:"12px 18px",fontWeight:800,letterSpacing:".06em",boxShadow:"0 0 22px rgba(40,210,255,.25)"}}
    >
      ← EXIT GALLERY
    </button>
    <div style={{position:"absolute",left:22,bottom:20,zIndex:100,pointerEvents:"none",color:"#a7c7d8",fontFamily:"monospace",fontSize:11,padding:"9px 12px",background:"rgba(3,12,25,.82)",borderRadius:7}}>
      MOVE: W A S D / ARROWS · E / ENTER NEAR AN EXHIBIT · ESC TO EXIT
    </div>
    {nearby && !info && <div style={{position:"absolute",left:"50%",bottom:76,transform:"translateX(-50%)",zIndex:110,pointerEvents:"none",padding:"11px 18px",border:`1px solid ${exhibitInfo[nearby].color}99`,borderRadius:10,background:"rgba(3,12,25,.88)",boxShadow:`0 0 28px ${exhibitInfo[nearby].color}35`,color:"#eafaff",fontFamily:"monospace",fontSize:12,letterSpacing:".08em",whiteSpace:"nowrap"}}>
      <span style={{color:exhibitInfo[nearby].color}}>E / ENTER</span> · INTERACT WITH {exhibitInfo[nearby].title}
    </div>}
    {info && <div role="dialog" aria-modal="true" aria-label={`${info.title} project details`} onClick={()=>setSelected(null)}
      style={{position:"absolute",inset:0,zIndex:150,display:"grid",placeItems:"center",padding:20,background:"rgba(0,5,14,.68)",backdropFilter:"blur(7px)"}}>
      <article onClick={event=>event.stopPropagation()} style={{position:"relative",width:"min(560px,100%)",maxHeight:"min(78vh,680px)",overflowY:"auto",padding:"28px",border:`1px solid ${info.color}88`,borderRadius:16,color:"#eafaff",background:"linear-gradient(145deg,rgba(8,27,47,.98),rgba(3,10,24,.98))",boxShadow:`0 0 45px ${info.color}25`,fontFamily:"system-ui,sans-serif"}}>
        <button type="button" onClick={()=>setSelected(null)} aria-label="Close project details" style={{position:"absolute",right:16,top:14,border:"1px solid #426078",borderRadius:8,padding:"6px 10px",color:"#dff7ff",background:"#0b2035",cursor:"pointer"}}>✕</button>
        <div style={{fontFamily:"monospace",fontSize:11,letterSpacing:".16em",color:info.color,marginBottom:10}}>HOLOGRAPHIC LAB / 0{selected==="caltrack"?"1":"2"}</div>
        <h2 style={{fontSize:"clamp(25px,4vw,36px)",letterSpacing:".04em",margin:"0 42px 5px 0"}}>{info.title}</h2>
        <div style={{fontFamily:"monospace",fontSize:11,color:"#9bb8cb",letterSpacing:".08em",marginBottom:18}}>{info.subtitle}</div>
        <p style={{fontSize:14,lineHeight:1.7,color:"#d2e4ef"}}>{info.description}</p>
        <h3 style={{fontSize:12,color:info.color,letterSpacing:".12em",margin:"22px 0 10px"}}>CORE CAPABILITIES</h3>
        <ul style={{paddingLeft:19,margin:0,color:"#d2e4ef",fontSize:13,lineHeight:1.9}}>{info.features.map(item=><li key={item}>{item}</li>)}</ul>
        <h3 style={{fontSize:12,color:info.color,letterSpacing:".12em",margin:"22px 0 10px"}}>TECHNOLOGY</h3>
        <div style={{display:"flex",flexWrap:"wrap",gap:7}}>{info.stack.map(item=><span key={item} style={{fontSize:11,padding:"6px 9px",border:"1px solid #31536b",borderRadius:20,color:"#c9e8f5",background:"#0b2035"}}>{item}</span>)}</div>
        <a href={info.link} target="_blank" rel="noreferrer" style={{display:"inline-block",marginTop:24,padding:"11px 15px",borderRadius:8,border:`1px solid ${info.color}`,color:"#f1fbff",textDecoration:"none",fontSize:12,fontWeight:700,letterSpacing:".04em"}}>VIEW PROJECT ↗</a>
      </article>
    </div>}
  </div>;
}
