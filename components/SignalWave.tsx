"use client";
import { useEffect, useRef, useState } from "react";

const labels = ["Signal stable", "Interruption detected", "Incident recorded", "Evidence hash preserved"];

export default function SignalWave() {
  const [d, setD] = useState("");
  const [phase, setPhase] = useState(0);
  const amp = useRef(22);
  const last = useRef(0);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const tick = (now: number) => {
      const s = (now / 1000) % 10;
      const p = s < 3.5 ? 0 : s < 5.5 ? 1 : s < 7.5 ? 2 : 3;
      if (p !== last.current) { last.current = p; setPhase(p); }
      const t = still ? 0 : now / 400;
      let path = "";
      for (let x = 0; x <= 600; x += 4) {
        const gap = p >= 1 && x > 230 && x < 370;
        const env = gap ? 0.04 : 1;
        const y = 70 + amp.current * Math.sin(x * 0.05 + t) * env;
        path += (x === 0 ? "M" : "L") + x + " " + y.toFixed(1);
      }
      setD(path);
      if (!still) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="wave" onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); amp.current = 10 + ((e.clientY - r.top) / r.height) * 30; }}>
      <svg viewBox="0 0 600 140" role="img" aria-label="Animated signal wave showing an interruption being recorded">
        <path d={d} fill="none" stroke={phase === 1 ? "#E0904F" : "#3CC4BF"} strokeWidth="2.5" />
        {phase >= 1 && <rect x="230" y="20" width="140" height="100" fill="#E0904F" opacity=".1" />}
      </svg>
      <div className="chips">
        {labels.map((l, i) => <span key={l} className={"chip" + (phase >= i && (phase !== 0 || i === 0) ? " on" : "")}>{l}</span>)}
      </div>
      <div className="note">Illustration of how a record is built. No real network data is shown here.</div>
    </div>
  );
}
