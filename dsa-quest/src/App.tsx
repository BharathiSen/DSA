import { useEffect, useRef, useState } from "react";
import { HashRouter, NavLink, Link, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { PROBLEMS, PATTERNS } from "./data";
import { getStore, levelOf, onToast, seed, streak, useStore, xpOf, type Toast } from "./game/progress";
import { useEngineStatus } from "./engine/useTrace";
import { warmUp } from "./engine/runner";
import MapPage from "./pages/MapPage";
import WorldPage from "./pages/WorldPage";
import ProblemPage from "./pages/ProblemPage";
import { CodexPage, PatternPage } from "./pages/CodexPage";
import LabPage from "./pages/LabPage";
import { CompaniesPage, CompanyPage } from "./pages/CompaniesPage";
import StatsPage from "./pages/StatsPage";
import ArenaPage from "./pages/ArenaPage";
import InterviewPage from "./pages/InterviewPage";

seed(PROBLEMS, Object.fromEntries(PATTERNS.map((p) => [p.id, p.name])));

function Hud() {
  const s = useStore();
  const xp = xpOf(s);
  const lv = levelOf(xp);
  const st = streak(s);
  const eng = useEngineStatus();
  return (
    <div className="hud">
      <span className={"engine-dot " + eng} title={`Python engine: ${eng}`} />
      <span className="streak" title="Daily streak">🔥 {st}</span>
      <div className="lvl" title={`${xp} XP`}>
        <div className="lvl-top">
          <span>
            Lv {lv.level} · <b>{lv.title}</b>
          </span>
          <span className="mono">{xp} XP</span>
        </div>
        <div className="xpbar">
          <i style={{ width: `${lv.pct * 100}%` }} />
        </div>
      </div>
    </div>
  );
}

function beep(freq = 880) {
  try {
    const ctx = new AudioContext();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.value = freq;
    o.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + 0.12);
    g.gain.setValueAtTime(0.08, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.26);
  } catch {
    /* audio blocked */
  }
}

function Toasts() {
  const [list, setList] = useState<(Toast & { id: number })[]>([]);
  const [confetti, setConfetti] = useState(0);
  const lastLevel = useRef(levelOf(xpOf()).level);
  useEffect(
    () =>
      onToast((t) => {
        const id = Math.random();
        setList((l) => [...l.slice(-3), { ...t, id }]);
        setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), 3200);
        if (getStore().sound) beep(t.text.includes("GOLD") ? 1320 : 880);
        const lv = levelOf(xpOf()).level;
        if (lv > lastLevel.current || t.text.includes("GOLD") || t.big) {
          setConfetti((c) => c + 1);
          if (lv > lastLevel.current) {
            setTimeout(() => setList((l) => [...l, { id: Math.random(), text: `⬆️ LEVEL UP! You are now ${levelOf(xpOf()).title}`, big: true }]), 400);
          }
          lastLevel.current = lv;
        }
      }),
    [],
  );
  return (
    <>
      <div className="toasts">
        <AnimatePresence>
          {list.map((t) => (
            <motion.div key={t.id} className="toast" initial={{ x: 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 80, opacity: 0 }}>
              {t.text}
              {t.xp ? <span className="xp">+{t.xp} XP</span> : null}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {confetti > 0 && <Confetti key={confetti} />}
    </>
  );
}

function Confetti() {
  const colors = ["#22d3ee", "#f472b6", "#a3e635", "#fbbf24", "#a78bfa"];
  return (
    <div className="confetti">
      {Array.from({ length: 60 }, (_, i) => (
        <i key={i} style={{ left: `${Math.random() * 100}%`, background: colors[i % colors.length], animationDelay: `${Math.random() * 0.5}s`, animationDuration: `${1.2 + Math.random()}s` }} />
      ))}
    </div>
  );
}

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  useEffect(() => {
    // start downloading Python in the background so the first visualizer is fast
    const t = setTimeout(() => warmUp(), 800);
    return () => clearTimeout(t);
  }, []);
  return (
    <HashRouter>
      <ScrollTop />
      <div className="app">
        <header className="topbar">
          <Link to="/" className="brand">
            <span className="logo">Q</span> DSA Quest
          </Link>
          <nav className="nav">
            <NavLink to="/" end>🗺️ Map</NavLink>
            <NavLink to="/codex">📘 Codex</NavLink>
            <NavLink to="/interview">🎤 Interview</NavLink>
            <NavLink to="/arena">🏟️ Arena</NavLink>
            <NavLink to="/lab">🔬 Lab</NavLink>
            <NavLink to="/companies">🏢 Companies</NavLink>
            <NavLink to="/stats">📊 Stats</NavLink>
          </nav>
          <Hud />
        </header>
        <main className="page">
          <Routes>
            <Route path="/" element={<MapPage />} />
            <Route path="/w/:id" element={<WorldPage />} />
            <Route path="/p/:id" element={<ProblemPage />} />
            <Route path="/codex" element={<CodexPage />} />
            <Route path="/codex/:id" element={<PatternPage />} />
            <Route path="/lab" element={<LabPage />} />
            <Route path="/arena" element={<ArenaPage />} />
            <Route path="/interview" element={<InterviewPage />} />
            <Route path="/companies" element={<CompaniesPage />} />
            <Route path="/companies/:name" element={<CompanyPage />} />
            <Route path="/stats" element={<StatsPage />} />
            <Route path="*" element={<MapPage />} />
          </Routes>
        </main>
        <footer className="footer">
          DSA Quest · 160 problems from your tracker + notebook · Python runs locally in your browser (Pyodide) · progress saved in this browser
        </footer>
        <Toasts />
      </div>
    </HashRouter>
  );
}
