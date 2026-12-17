"use client";
import { useEffect, useRef, useState } from "react";

// from and to: the stretch of the scroll each stop owns
const STOPS = [
  { name: "Infinity pool", text: "70 m², facing the rice fields", from: 0, to: 0.3 },
  { name: "Pool bar", text: "Set down at water level", from: 0.3, to: 0.72 },
  { name: "Villas", text: "Each with a private pool", from: 0.72, to: 1 },
];
const headHeight = () => document.querySelector<HTMLElement>(".head")?.offsetHeight ?? 0;

export default function Grounds() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(0);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = root.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let api: { set(v: number): void; dispose(): void } | undefined;
    let dead = false;
    const update = () => {
      const travel = el.offsetHeight - stage.current!.offsetHeight;
      const top = el.getBoundingClientRect().top - headHeight();
      const p = travel > 4 ? Math.min(1, Math.max(0, -top / travel)) : 0;
      api?.set(p);
      stage.current!.style.setProperty("--p", p.toFixed(4));
      setStep(p < STOPS[0].to ? 0 : p < STOPS[1].to ? 1 : 2);
    };
    // three.js is only fetched once the visitor starts using the page and is close to this section
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      try {
        const { createRelief } = await import("@/lib/reliefScene");
        if (dead) return;
        api = createRelief(canvas.current!, { still, onReady: () => setOn(true) });
        update();
      } catch {
        /* without WebGL the photograph stays in place */
      }
    }, { rootMargin: innerWidth < 768 ? "300px 0px" : "700px 0px" });
    const SIGNS = ["scroll", "touchstart", "pointermove", "keydown"];
    const wake = () => { SIGNS.forEach((s) => removeEventListener(s, wake)); io.observe(el); };
    if (scrollY > 0) wake();
    else SIGNS.forEach((s) => addEventListener(s, wake, { passive: true }));
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      dead = true;
      SIGNS.forEach((s) => removeEventListener(s, wake));
      io.disconnect();
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
      api?.dispose();
    };
  }, []);

  const go = (i: number) => {
    const el = root.current!;
    const travel = el.offsetHeight - stage.current!.offsetHeight;
    const y = el.getBoundingClientRect().top + scrollY - headHeight() + travel * (i / 2);
    const { lenis } = window as unknown as { lenis?: { scrollTo(y: number): void } };
    if (lenis) lenis.scrollTo(y);
    else scrollTo({ top: y });
  };

  return (
    <section id="resort" ref={root} className="grounds" aria-labelledby="resort-h">
      <div className="grounds-stage" ref={stage}>
        <div className="grounds-view">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/garden.webp" width={960} height={540} loading="lazy" decoding="async" alt="Drone view straight down onto the pool, its parasols, the round pool bar roof and the villa gardens" />
          <canvas ref={canvas} className={on ? "on" : undefined} aria-hidden="true" />
        </div>
        <div className="grounds-copy">
          <div className="grounds-intro">
            <h2 id="resort-h">The resort</h2>
            <p>27 suites and villas in Tegallalang village, ten minutes from Ubud centre.</p>
            <p className="name">The name joins <i lang="jv">waras</i>, health, and <i lang="jv">ubad</i>, remedy.</p>
          </div>
          <ol>
            {STOPS.map((s, i) => (
              <li key={s.name} className={i === step ? "is-on" : undefined} style={{ "--from": s.from, "--to": s.to } as React.CSSProperties}>
                <button type="button" onClick={() => go(i)} aria-current={i === step ? "step" : undefined}>
                  <span className="stop-name">{s.name}</span>
                  <span className="stop-text">{s.text}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
