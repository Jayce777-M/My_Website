"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Stars, Text } from "@react-three/drei";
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

function GalleryWorld() {
  const player = useRef<THREE.Group>(null);
  const keys = useRef(new Set<string>());

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(k)) {
        e.preventDefault(); keys.current.add(k);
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
  }, []);

  useFrame(({ camera }, delta) => {
    if (!player.current) return;
    const k = keys.current;
    const f = (k.has("w") || k.has("arrowup") ? 1 : 0) - (k.has("s") || k.has("arrowdown") ? 1 : 0);
    const x = (k.has("d") || k.has("arrowright") ? 1 : 0) - (k.has("a") || k.has("arrowleft") ? 1 : 0);
    if (f || x) {
      const move = new THREE.Vector3(x, 0, -f).normalize().multiplyScalar(4 * delta);
      player.current.position.x = THREE.MathUtils.clamp(player.current.position.x + move.x, -8, 8);
      player.current.position.z = THREE.MathUtils.clamp(player.current.position.z + move.z, -6, 6);
    }
    const target = player.current.position.clone().add(new THREE.Vector3(0, 1.1, 0));
    camera.position.lerp(target.clone().add(new THREE.Vector3(0, 3, 5.4)), 1 - Math.exp(-5 * delta));
    camera.lookAt(target);
  });

  return <group ref={player} position={[0,0,4.5]}>
    <mesh position={[0,1.1,0]} castShadow>
      <capsuleGeometry args={[0.34,0.9,5,12]}/>
      <meshStandardMaterial color="#244b68" metalness={0.7}/>
    </mesh>
    <mesh position={[0,1.9,0]}>
      <sphereGeometry args={[0.28,24,18]}/>
      <meshStandardMaterial color="#8adfff" metalness={0.8}/>
    </mesh>
  </group>;
}

function Exhibit({ position, title, subtitle, color, onSelect }: {
  position:[number,number,number]; title:string; subtitle:string; color:string; onSelect:()=>void;
}) {
  const orb = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  useFrame(({clock}) => { if (orb.current) orb.current.rotation.y = clock.elapsedTime * 0.45; });
  return <group position={position} onClick={(event)=>{event.stopPropagation();onSelect();}} onPointerOver={()=>setHovered(true)} onPointerOut={()=>setHovered(false)}>
    <mesh position={[0,0.08,0]}>
      <cylinderGeometry args={[1.05,1.2,0.16,48]}/>
      <meshStandardMaterial color="#122a40" metalness={0.8}/>
    </mesh>
    <mesh position={[0,0.18,0]}>
      <torusGeometry args={[0.92,0.025,8,64]}/>
      <meshBasicMaterial color={color}/>
    </mesh>
    <Float speed={1.1} floatIntensity={0.16}>
      <mesh ref={orb} position={[0,1.45,0]}>
        <icosahedronGeometry args={[0.72,2]}/>
        <meshBasicMaterial color={color} wireframe/>
      </mesh>
    </Float>
    <Text position={[0,2.55,0]} fontSize={0.28} color="#eafaff" anchorX="center">{title}</Text>
    <Text position={[0,2.18,0]} fontSize={0.12} color="#9cc9dc" anchorX="center">{subtitle}</Text>
    <Text position={[0,0.52,0]} fontSize={0.105} color={hovered ? "#ffffff" : color} anchorX="center">CLICK TO EXPLORE</Text>
    <pointLight position={[0,1.2,0]} color={color} intensity={hovered ? 1.8 : 1.1} distance={4}/>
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

function GalleryArchitecture({onSelect}: {onSelect:(id:ExhibitId)=>void}) {
  return <>
    <color attach="background" args={["#030916"]}/>
    <fog attach="fog" args={["#030916",18,34]}/>
    <ambientLight intensity={0.72}/>
    <directionalLight position={[2,9,5]} intensity={1.4} color="#d5efff"/>
    <pointLight position={[0,5.5,-2]} color="#168dff" intensity={18} distance={18}/>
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
    <Stars radius={42} depth={25} count={650} factor={2} fade speed={0.15}/>
    <Text position={[0,5.95,-7.08]} fontSize={0.48} color="#a7edff" anchorX="center">INNOVATION GALLERY</Text>
    <Text position={[0,5.42,-7.06]} fontSize={0.16} color="#83aabd" anchorX="center">IDEAS ENGINEERED INTO REALITY</Text>
    <Exhibit position={[-5.4,0,-1]} title="CALTRACK" subtitle="DAILY NUTRITION TRACKING" color="#28dfff" onSelect={()=>onSelect("caltrack")}/>
    <Exhibit position={[5.4,0,-1]} title="MECCAFIX" subtitle="SMART VEHICLE DIAGNOSTICS" color="#a78bfa" onSelect={()=>onSelect("meccafix")}/>
    <LoadingExhibit/>
    <Float speed={0.7} rotationIntensity={0.08} floatIntensity={0.12}>
      <group position={[0,3.35,-2.5]}>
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
      <GalleryArchitecture onSelect={setSelected}/>
      <GalleryWorld/>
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
      MOVE: W A S D / ARROW KEYS · ESC TO EXIT
    </div>
    {info && <div role="dialog" aria-modal="true" aria-label={`${info.title} project details`} onClick={()=>setSelected(null)}
      style={{position:"absolute",inset:0,zIndex:150,display:"grid",placeItems:"center",padding:20,background:"rgba(0,5,14,.68)",backdropFilter:"blur(7px)"}}>
      <article onClick={event=>event.stopPropagation()} style={{position:"relative",width:"min(560px,100%)",maxHeight:"min(78vh,680px)",overflowY:"auto",padding:"28px",border:`1px solid ${info.color}88`,borderRadius:16,color:"#eafaff",background:"linear-gradient(145deg,rgba(8,27,47,.98),rgba(3,10,24,.98))",boxShadow:`0 0 45px ${info.color}25`,fontFamily:"system-ui,sans-serif"}}>
        <button type="button" onClick={()=>setSelected(null)} aria-label="Close project details" style={{position:"absolute",right:16,top:14,border:"1px solid #426078",borderRadius:8,padding:"6px 10px",color:"#dff7ff",background:"#0b2035",cursor:"pointer"}}>✕</button>
        <div style={{fontFamily:"monospace",fontSize:11,letterSpacing:".16em",color:info.color,marginBottom:10}}>PROJECT EXHIBIT / 0{selected==="caltrack"?"1":"2"}</div>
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
