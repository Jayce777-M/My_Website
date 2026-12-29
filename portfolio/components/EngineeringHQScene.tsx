"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles, Stars, Text } from "@react-three/drei";
import { Suspense, useRef, useState } from "react";
import * as THREE from "three";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, X } from "lucide-react";

type StationId = "languages" | "stack" | "ai";

const stations: Array<{
  id: StationId;
  title: string;
  subtitle: string;
  color: string;
  items: string[];
  detail: string;
}> = [
  {
    id: "languages",
    title: "LANGUAGE CORE",
    subtitle: "PROGRAMMING FOUNDATIONS",
    color: "#65e7ff",
    items: ["Java", "Python", "JavaScript", "TypeScript", "C++"],
    detail: "I use programming fundamentals to build application logic, APIs, and reliable software. My core languages include Java, Python, JavaScript, TypeScript, and C++."
  },
  {
    id: "stack",
    title: "FULL-STACK SYSTEMS",
    subtitle: "FRAMEWORKS · DATA · DELIVERY",
    color: "#a78bfa",
    items: ["React", "React Native", "Expo", "Node.js", "Express", "Django", "MySQL", "Git / GitHub"],
    detail: "I work across frontend and backend development, connecting user experiences to APIs and data. My toolkit includes React, React Native, Expo, Node.js, Express, Django, MySQL, and Git."
  },
  {
    id: "ai",
    title: "INTELLIGENCE LAB",
    subtitle: "APPLIED AI · COMPUTER VISION",
    color: "#7ef0c2",
    items: ["OpenAI API", "ML Kit", "Computer Vision", "Machine Learning", "Intelligent Systems"],
    detail: "I'm interested in practical AI: multimodal interfaces, computer vision, and intelligent systems that solve real problems. MeccaFix is one example of applying AI-assisted diagnosis to automotive troubleshooting."
  }
];

function HologramCore() {
  const ring = useRef<THREE.Group>(null);
  const orb = useRef<THREE.Mesh>(null);
  useFrame(({ clock }, delta) => {
    if (ring.current) ring.current.rotation.y += delta * 0.22;
    if (orb.current) {
      orb.current.rotation.y += delta * 0.35;
      orb.current.position.y = 2.45 + Math.sin(clock.elapsedTime * 1.15) * 0.12;
    }
  });
  return (
    <group position={[0, 0, -1.1]}>
      <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.45, 1.65, 0.22, 48]} />
        <meshStandardMaterial color="#10243a" metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.35, 0.035, 8, 80]} />
        <meshBasicMaterial color="#65e7ff" />
      </mesh>
      <group ref={ring} position={[0, 2.35, 0]}>
        <mesh rotation={[Math.PI / 2, 0.25, 0]}>
          <torusGeometry args={[1.0, 0.018, 8, 64]} />
          <meshBasicMaterial color="#65e7ff" transparent opacity={0.75} />
        </mesh>
        <mesh rotation={[0.8, 0, 0.5]}>
          <torusGeometry args={[0.72, 0.014, 8, 64]} />
          <meshBasicMaterial color="#a78bfa" transparent opacity={0.8} />
        </mesh>
      </group>
      <mesh ref={orb} position={[0, 2.45, 0]}>
        <icosahedronGeometry args={[0.48, 2]} />
        <meshPhysicalMaterial color="#9beeff" emissive="#147ca5" emissiveIntensity={1.8} metalness={0.45} roughness={0.16} wireframe />
      </mesh>
      <pointLight position={[0, 2.4, 0]} color="#65e7ff" intensity={5} distance={8} />
    </group>
  );
}

function DataStation({
  position, station, onChoose, active
}: {
  position: [number, number, number];
  station: typeof stations[number];
  onChoose: (id: StationId) => void;
  active: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * (active ? 0.13 : 0.025);
  });
  return (
    <group ref={group} position={position} onClick={(event) => { event.stopPropagation(); onChoose(station.id); }}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[2.5, 1.45, 0.22]} />
        <meshStandardMaterial color="#102238" metalness={0.75} roughness={0.24} emissive={station.color} emissiveIntensity={active ? 0.22 : 0.08} />
      </mesh>
      <mesh position={[0, 0.78, 0.13]}>
        <planeGeometry args={[2.22, 1.16]} />
        <meshBasicMaterial color="#071525" />
      </mesh>
      <mesh position={[0, 0.78, 0.15]}>
        <planeGeometry args={[2.05, 0.025]} />
        <meshBasicMaterial color={station.color} />
      </mesh>
      <Text position={[0, 1.12, 0.17]} fontSize={0.17} color={station.color} anchorX="center" anchorY="middle" maxWidth={2.1}>
        {station.title}
      </Text>
      <Text position={[0, 0.78, 0.17]} fontSize={0.095} color="#d5e8f4" anchorX="center" anchorY="middle" maxWidth={2.1}>
        {station.subtitle}
      </Text>
      <Text position={[0, 0.42, 0.17]} fontSize={0.09} color="#8daec2" anchorX="center" anchorY="middle">
        CLICK TO ACCESS
      </Text>
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[2.85, 0.14, 0.65]} />
        <meshStandardMaterial color="#233b53" metalness={0.9} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.21, 0.34]}>
        <boxGeometry args={[2.55, 0.025, 0.035]} />
        <meshBasicMaterial color={station.color} />
      </mesh>
      {active && <pointLight position={[0, 1.0, 0.8]} color={station.color} intensity={2.5} distance={4} />}
    </group>
  );
}

function HQWorld({ onChoose, activeId }: { onChoose: (id: StationId) => void; activeId: StationId | null }) {
  return (
    <>
      <color attach="background" args={["#030914"]} />
      <fog attach="fog" args={["#030914", 13, 34]} />
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 8, 5]} intensity={1.4} color="#d6edff" />
      <pointLight position={[-5, 3, -2]} intensity={18} distance={13} color="#397cff" />
      <pointLight position={[5, 3, -4]} intensity={15} distance={12} color="#9b6cff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} receiveShadow>
        <planeGeometry args={[40, 34]} />
        <meshStandardMaterial color="#081426" metalness={0.5} roughness={0.62} />
      </mesh>
      <gridHelper args={[34, 34, "#245477", "#10233d"]} position={[0, -0.045, 0]} />
      {/* Glass-like perimeter walls */}
      {[
        { p: [0, 3.1, -8.2] as [number, number, number], s: [17, 6.2, 0.18] as [number, number, number] },
        { p: [-8.4, 3.1, 0] as [number, number, number], s: [0.18, 6.2, 16.5] as [number, number, number] },
        { p: [8.4, 3.1, 0] as [number, number, number], s: [0.18, 6.2, 16.5] as [number, number, number] }
      ].map((wall, i) => (
        <mesh key={i} position={wall.p}>
          <boxGeometry args={wall.s} />
          <meshPhysicalMaterial color="#1b4b68" metalness={0.35} roughness={0.18} transparent opacity={0.16} emissive="#17658c" emissiveIntensity={0.15} />
        </mesh>
      ))}
      <HologramCore />
      <Float speed={0.5} rotationIntensity={0.08} floatIntensity={0.12}>
        <Text position={[0, 5.7, -7.8]} fontSize={0.52} color="#d6f4ff" anchorX="center" anchorY="middle" outlineWidth={0.012} outlineColor="#071321">
          ENGINEERING HQ
        </Text>
        <Text position={[0, 5.15, -7.8]} fontSize={0.16} color="#8fb8d0" anchorX="center" anchorY="middle">
          SYSTEMS · SOFTWARE · INTELLIGENCE
        </Text>
      </Float>
      <DataStation station={stations[0]} position={[-5.2, 0, 2.8]} onChoose={onChoose} active={activeId === "languages"} />
      <DataStation station={stations[1]} position={[5.2, 0, 2.8]} onChoose={onChoose} active={activeId === "stack"} />
      <DataStation station={stations[2]} position={[0, 0, -5.2]} onChoose={onChoose} active={activeId === "ai"} />
      <Sparkles count={140} scale={[16, 7, 16]} size={1.6} speed={0.22} color="#80dcff" />
      <Stars radius={45} depth={28} count={900} factor={2.4} fade speed={0.25} />
    </>
  );
}

export default function EngineeringHQScene({ onExit }: { onExit: () => void }) {
  const [activeId, setActiveId] = useState<StationId | null>(null);
  const activeStation = stations.find((station) => station.id === activeId) ?? null;

  return (
    <section style={{ position: "absolute", inset: 0, zIndex: 5, overflow: "hidden", background: "#030914" }} aria-label="Engineering HQ interactive interior">
      <Canvas camera={{ position: [0, 7.8, 13.5], fov: 52 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: false }}>
        <Suspense fallback={null}>
          <HQWorld onChoose={setActiveId} activeId={activeId} />
      </Suspense>
      </Canvas>
      <div style={{ position: "absolute", top: 18, left: 18, zIndex: 20, pointerEvents: "none", color: "#d9f4ff", fontFamily: "DM Mono, monospace", letterSpacing: ".12em", fontSize: 10 }}>
        JIREH.EXE / ENGINEERING HQ
      </div>
      <button onClick={onExit} aria-label="Exit Engineering HQ" style={{ position: "absolute", top: 16, right: 16, zIndex: 30, pointerEvents: "auto", display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 14px", border: "1px solid rgba(101,231,255,.55)", borderRadius: 8, background: "rgba(4,16,29,.88)", color: "#d9f4ff", cursor: "pointer", fontFamily: "DM Mono, monospace", fontSize: 11 }}>
        <ArrowLeft size={14} /> RETURN TO CAMPUS
      </button>
      <div style={{ position: "absolute", bottom: 18, left: 18, zIndex: 10, color: "#9bb9cc", fontFamily: "DM Mono, monospace", fontSize: 10, letterSpacing: ".08em", pointerEvents: "none" }}>
        SELECT A HOLOGRAPHIC STATION TO EXPLORE
      </div>
      <AnimatePresence>
        {activeStation && (
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
            style={{ position: "absolute", right: 18, bottom: 18, zIndex: 25, width: "min(390px, calc(100% - 36px))", maxHeight: "62%", overflowY: "auto", padding: 20, border: `1px solid ${activeStation.color}77`, borderRadius: 12, background: "rgba(4,13,26,.94)", color: "#e5f4ff", boxShadow: `0 0 35px ${activeStation.color}22`, backdropFilter: "blur(14px)" }}>
            <button onClick={() => setActiveId(null)} aria-label="Close station details" style={{ position: "absolute", top: 12, right: 12, border: 0, background: "transparent", color: "#c4d8e8", cursor: "pointer" }}><X size={17} /></button>
            <div style={{ fontFamily: "DM Mono, monospace", fontSize: 10, letterSpacing: ".13em", color: activeStation.color, marginBottom: 10 }}>ACCESS GRANTED / {activeStation.id.toUpperCase()}</div>
            <h2 style={{ fontSize: 21, lineHeight: 1.15, margin: "0 28px 10px 0" }}>{activeStation.title}</h2>
            <p style={{ color: "#b9cede", fontSize: 13, lineHeight: 1.65, margin: "0 0 14px" }}>{activeStation.detail}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
              {activeStation.items.map((item) => <span key={item} style={{ padding: "6px 9px", borderRadius: 5, border: `1px solid ${activeStation.color}55`, color: "#d9efff", background: `${activeStation.color}12`, fontFamily: "DM Mono, monospace", fontSize: 10 }}>{item}</span>)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
