"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight, Code2, Cpu, ExternalLink, GraduationCap, Github,
  Linkedin, LockKeyhole, Mail, MapPin, Radio, Sparkles, Terminal,
  Wrench, BookOpen, X,
} from "lucide-react";
import { useState, type ReactNode } from "react";

const WorldCanvas = dynamic(() => import("./WorldCanvas"), { ssr: false });
const InnovationGalleryScene = dynamic(() => import("./InnovationGalleryScene"), { ssr: false });
const EngineeringHQScene = dynamic(() => import("./EngineeringHQScene"), { ssr: false });

type ZoneId = "projects" | "experience" | "education";

const GITHUB = "https://github.com/Jayce777-M";
const LINKEDIN = "https://www.linkedin.com/in/jireh-asumah-954a6920a/";

function ExternalButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="button" href={href} target="_blank" rel="noreferrer"
      style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      {children}<ExternalLink size={13} />
    </a>
  );
}

function PanelIntro({ label, title, description }: {
  label: string; title: string; description: string;
}) {
  return <>
    <div className="section-kicker">{label}</div>
    <h2 id="zone-title">{title}</h2>
    <p>{description}</p>
  </>;
}

function ProjectLab() {
  return <div className="destination-content">
    <PanelIntro label="ZONE 01 / PROJECT LAB" title="Things I've built."
      description="A look inside my software projects and the problems I'm working to solve. Project details will grow as each build is documented and ready to share." />
    <article className="destination-feature">
      <div className="destination-card-topline">
        <span className="destination-tag">FEATURED PROJECT</span>
        <span className="destination-status destination-status-active">IN DEVELOPMENT</span>
      </div>
      <div className="destination-card-title"><Code2 size={20} /><h3>MeccaFix</h3></div>
      <p>An AI-assisted automotive diagnostics app concept designed to help drivers understand potential vehicle issues using text, images, and voice input.</p>
      <div className="tech-list">
        {["React Native", "Expo", "JavaScript", "OpenAI API", "ML Kit"].map(x => <span key={x}>{x}</span>)}
      </div>
      <p className="destination-note">Planned capabilities include symptom-based guidance, image-assisted diagnosis, voice input, and vehicle-related lookup features.</p>
    </article>
    <div className="destination-grid">
      {[
        ["PROJECT SLOT 02", "Next build loading...", "Reserved for a future project. Details will appear once the work is ready to present."],
        ["PROJECT SLOT 03", "Under construction", "Reserved for another application, experiment, or engineering project."],
      ].map(([tag, title, description]) => <article className="destination-card destination-placeholder" key={tag}>
        <div className="destination-card-topline"><span className="destination-tag">{tag}</span><LockKeyhole size={16} /></div>
        <h3>{title}</h3><p>{description}</p><span className="destination-status">CLASSIFIED / RESERVED</span>
      </article>)}
    </div>
    <div className="destination-actions"><ExternalButton href={GITHUB}><Github size={15} /> Explore GitHub</ExternalButton></div>
  </div>;
}

function EngineeringHQ() {
  const groups = [
    { tag: "LANGUAGES", title: "Building blocks", icon: <Code2 size={17} />, items: ["Java", "Python", "JavaScript", "TypeScript", "C++"] },
    { tag: "FRAMEWORKS & TOOLS", title: "Engineering toolkit", icon: <Wrench size={17} />, items: ["React", "React Native", "Expo", "Node.js", "Express", "Django", "MySQL", "Git / GitHub"] },
  ];
  return <div className="destination-content">
    <PanelIntro label="ZONE 02 / ENGINEERING HQ" title="How I work."
      description="Computer science graduate interested in full-stack engineering and applied AI. I enjoy taking a problem from an initial idea through implementation, testing, and refinement." />
    <div className="destination-grid">
      {groups.map(group => <article className="destination-card" key={group.tag}>
        <div className="destination-card-topline"><span className="destination-tag">{group.tag}</span>{group.icon}</div>
        <h3>{group.title}</h3><div className="tech-list">{group.items.map(x => <span key={x}>{x}</span>)}</div>
      </article>)}
    </div>
    <article className="destination-card">
      <div className="destination-card-topline"><span className="destination-tag">AREAS OF INTEREST</span><Cpu size={17} /></div>
      <h3>Where I want to go deeper</h3>
      <div className="tech-list">{["Applied AI", "Machine Learning", "Computer Vision", "Intelligent Systems", "API Design", "Software Engineering"].map(x => <span key={x}>{x}</span>)}</div>
    </article>
    <div className="destination-actions">
      <ExternalButton href={GITHUB}><Github size={15} /> GitHub</ExternalButton>
      <ExternalButton href={LINKEDIN}><Linkedin size={15} /> LinkedIn</ExternalButton>
    </div>
  </div>;
}

function Academy() {
  return <div className="destination-content">
    <PanelIntro label="ZONE 03 / THE ACADEMY" title="Always learning."
      description="My academic foundation and continued learning path in computer science, cybersecurity, and intelligent software systems." />
    <article className="destination-feature">
      <div className="destination-card-topline"><span className="destination-tag">UNDERGRADUATE EDUCATION</span><GraduationCap size={19} /></div>
      <h3>BSc Computer Science</h3><p>University of North Georgia</p>
      <p className="destination-note">Academic foundation in computer science, programming, and software development.</p>
    </article>
    <div className="destination-grid">
      <article className="destination-card">
        <div className="destination-card-topline"><span className="destination-tag">CERTIFICATION</span><BookOpen size={17} /></div>
        <h3>Google Cybersecurity Professional Certificate</h3>
        <p>Currently working through the professional certificate curriculum.</p>
        <span className="destination-status destination-status-active">IN PROGRESS</span>
      </article>
      <article className="destination-card">
        <div className="destination-card-topline"><span className="destination-tag">CONTINUED LEARNING</span><Sparkles size={17} /></div>
        <h3>Next areas of study</h3>
        <div className="tech-list">{["AI Engineering", "Cloud Computing", "System Design", "Computer Vision"].map(x => <span key={x}>{x}</span>)}</div>
      </article>
    </div>
  </div>;
}

export default function UniverseExperience() {
  const [activeZone, setActiveZone] = useState<ZoneId | null>(null);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [interiorOpen, setInteriorOpen] = useState(false);
  const [engineeringOpen, setEngineeringOpen] = useState(false);
  const closeZone = () => setActiveZone(null);

  return <main className="universe-shell">
    <div className="noise" />
    <header className="topbar">
      <a className="brand" href="#home" aria-label="Jireh home">
        <span className="brand-mark">J/</span>
        <span>JIREH<span style={{ color: "var(--cyan)" }}>.EXE</span><br /><small>DEVELOPER UNIVERSE</small></span>
      </a>
      <nav className="nav-links" aria-label="Main navigation">
        <a href="#world">Universe</a><a href="#zones">Explore</a><a href="#about">About</a>
        <a href={GITHUB} target="_blank" rel="noreferrer">GitHub ↗</a>
      </nav>
      <div className="status"><span className="status-dot" /> SYSTEM ONLINE</div>
    </header>

    <section className="hero" id="home" style={{ position: "relative" }}>
      {interiorOpen ? <InnovationGalleryScene onExit={() => setInteriorOpen(false)} /> : engineeringOpen ? <EngineeringHQScene onExit={() => setEngineeringOpen(false)} /> : (
        <WorldCanvas
          onSelect={(zone) => {
            if (zone === "experience") { setActiveZone(null); setEngineeringOpen(true); }
            else setActiveZone(zone as ZoneId);
          }}
          onEnter={(zone) => {
            if (zone === "projects") { setActiveZone(null); setInteriorOpen(true); }
            else if (zone === "experience") { setActiveZone(null); setEngineeringOpen(true); }
            else setActiveZone(zone as ZoneId);
          }}
        />
      )}
      <div className="hero-vignette" />
      <motion.div className="hero-content" style={{ maxWidth: 520, padding: "clamp(16px, 2vw, 26px)", transform: "translateY(-2%)" }} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: "easeOut" }}>
        <div className="eyebrow" style={{ fontSize: "clamp(9px, .8vw, 11px)", letterSpacing: ".16em" }}>FULL-STACK ENGINEERING · APPLIED AI</div>
        <h1 style={{ fontSize: "clamp(2.15rem, 4.1vw, 4.35rem)", lineHeight: ".91", letterSpacing: "-.055em", margin: "12px 0" }}>BUILDING<br /><span>BEYOND</span><span className="accent">BOUNDARIES.</span></h1>
        <p className="hero-copy" style={{ maxWidth: 390, fontSize: "clamp(.82rem, 1vw, .96rem)", lineHeight: 1.55 }}>I'm <strong>Jireh</strong> — a computer science graduate building intelligent applications and thoughtful software that solve problems in the real world.</p>
        <div className="hero-actions" style={{ gap: 8, marginTop: 14 }}>
          <a className="button button-primary" style={{ padding: "9px 13px", fontSize: 12 }} href="#zones">Explore universe <ArrowRight size={13} /></a>
          <button className="button" style={{ padding: "9px 13px", fontSize: 12 }} onClick={() => setTerminalOpen(true)}><Terminal size={13} /> Terminal</button>
        </div>
        <div className="hero-meta" style={{ marginTop: 12, fontSize: 10 }}><span><MapPin size={11} /> <b>SOFTWARE · AI</b></span><span><Cpu size={11} /> <b>BUILDING WHAT'S NEXT</b></span></div>
        <div className="control-hint" style={{ marginTop: 10, fontSize: 9, maxWidth: 390 }}>WASD / ARROWS TO MOVE · E TO INTERACT · CLICK A STRUCTURE TO ENTER</div>
      </motion.div>
      <div className="world-hud" style={{ transform: "scale(.84)", transformOrigin: "top right", opacity: .88 }}>
        <div className="hud-label">EXPLORER PROFILE</div><div className="hud-title">JIREH / ENGINEER</div>
        <div className="hud-row"><span>MISSION PROGRESS</span><span>IN PROGRESS</span></div><div className="hud-bar"><span /></div>
        <div className="hud-row"><span>ACTIVE SPECIALTY</span><span>AI + FULL STACK</span></div>
        <div className="hud-row"><span>WORLD STATUS</span><span style={{ color: "var(--green)" }}>ONLINE</span></div>
      </div>
      <div className="scroll-cue">SCROLL TO EXPLORE</div>
    </section>

    <section className="section" id="zones">
      <div className="section-kicker">/ SELECT YOUR DESTINATION</div><h2>Explore the universe.</h2>
      <p className="section-intro">Explore the campus or select a destination below to open its holographic interface.</p>
      <div className="zone-grid">
        <button className="zone-card" onClick={() => setActiveZone("projects")} style={{ textAlign: "left", cursor: "pointer" }}>
          <span className="zone-index">01 / LAB</span><span className="zone-icon"><Code2 size={20} /></span><h3>Project Lab</h3><p>Explore applications, experiments, and the engineering behind them.</p>
        </button>
        <button className="zone-card" onClick={() => setActiveZone("experience")} style={{ textAlign: "left", cursor: "pointer" }}>
          <span className="zone-index">02 / HQ</span><span className="zone-icon"><Cpu size={20} /></span><h3>Engineering HQ</h3><p>Discover my technical toolkit and areas of engineering interest.</p>
        </button>
        <button className="zone-card" onClick={() => setActiveZone("education")} style={{ textAlign: "left", cursor: "pointer" }}>
          <span className="zone-index">03 / ACADEMY</span><span className="zone-icon"><GraduationCap size={20} /></span><h3>The Academy</h3><p>Explore my computer science foundation and continued learning.</p>
        </button>
      </div>
    </section>

    <section className="section" id="about" style={{ paddingTop: 70 }}>
      <div className="section-kicker">/ THE BUILDER BEHIND THE WORLD</div>
      <h2>Technology should<br />make a difference.</h2>
      <p className="section-intro">I care about building software that is useful beyond the screen: tools that make information more accessible, help people make better decisions, and turn ambitious ideas into working products.</p>
      <div className="hero-actions">
        <ExternalButton href={GITHUB}><Github size={14} /> GitHub</ExternalButton>
        <ExternalButton href={LINKEDIN}><Linkedin size={14} /> LinkedIn</ExternalButton>
        <a className="button" href="mailto:jireh7623@gmail.com">
          <Mail size={14} /> Email me
        </a>      
      </div>
    </section>

    <footer className="footer">
      <span>© {new Date().getFullYear()} JIREH.EXE · BUILT WITH CURIOSITY</span>
      <span>DESIGNED TO EXPLORE · ENGINEERED TO WORK</span>
    </footer>

    <AnimatePresence>
      {activeZone && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeZone}>
        <motion.div className="modal destination-modal" role="dialog" aria-modal="true" aria-labelledby="zone-title"
          initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.98 }}
          transition={{ duration: 0.22, ease: "easeOut" }} onClick={event => event.stopPropagation()}>
          <button className="modal-close" onClick={closeZone} aria-label="Close destination"><X size={17} /></button>
          {activeZone === "projects" && <ProjectLab />}
          {activeZone === "experience" && <EngineeringHQ />}
          {activeZone === "education" && <Academy />}
          <div className="destination-footer">
            <span className="control-hint">DESTINATION INTERFACE / PHASE 01</span>
            <button className="button" onClick={closeZone}>Return to campus <ArrowRight size={14} /></button>
          </div>
        </motion.div>
      </motion.div>}

      {terminalOpen && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setTerminalOpen(false)}>
        <motion.div className="modal" role="dialog" aria-modal="true" aria-labelledby="terminal-title"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} onClick={event => event.stopPropagation()}>
          <button className="modal-close" onClick={() => setTerminalOpen(false)} aria-label="Close terminal"><X size={17} /></button>
          <div className="section-kicker"><Radio size={12} style={{ display: "inline", verticalAlign: "middle" }} /> JIREH SHELL / SESSION 001</div>
          <h2 id="terminal-title">Terminal initialized.</h2>
          <p style={{ fontFamily: "DM Mono, monospace", color: "#8deaff" }}>visitor@jireh-universe:~$ help</p>
          <p>Available commands: <strong>about</strong>, <strong>projects</strong>, <strong>skills</strong>, <strong>contact</strong>, <strong>resume</strong>.</p>
          <p className="control-hint">INTERACTIVE COMMAND EXECUTION COMING IN THE NEXT BUILD.</p>
        </motion.div>
      </motion.div>}
    </AnimatePresence>
  </main>;
}
