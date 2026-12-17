"use client";
import { useEffect, useState, type ComponentType } from "react";

// Smooth scrolling and scroll choreography load after the first screen has painted.
// Until then the page works as plain HTML, with native anchors.
export default function MotionGate() {
  const [Motion, setMotion] = useState<ComponentType | null>(null);
  useEffect(() => {
    let live = true, id = 0;
    const load = () => { id = window.setTimeout(() => import("./Motion").then((m) => { if (live) setMotion(() => m.default); }), 120); };
    if (document.readyState === "complete") load();
    else addEventListener("load", load, { once: true });
    return () => { live = false; clearTimeout(id); removeEventListener("load", load); };
  }, []);
  return Motion ? <Motion /> : null;
}
