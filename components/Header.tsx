"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BOOKING, NAV } from "@/lib/content";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const nav = useRef<HTMLElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  // the page behind must be focusable again before the in-page link moves focus into it
  const follow = () => { document.getElementById("main")!.inert = false; setOpen(false); };

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -54% 0px" },
    );
    document.querySelectorAll("main > section").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    document.getElementById("main")!.inert = open;
    if (!open) return;
    nav.current?.querySelector("a")?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); burger.current?.focus(); } };
    const mq = matchMedia("(min-width: 1100px)");
    const close = () => setOpen(false);
    addEventListener("keydown", key);
    mq.addEventListener("change", close);
    return () => { removeEventListener("keydown", key); mq.removeEventListener("change", close); };
  }, [open]);

  return (
    <header className="head">
      <a href="#home" className="head-logo" aria-label="Kuwarasan, back to top" onClick={follow}>
        <Image src="/img/logo.webp" width={570} height={270} alt="Kuwarasan A Pramana Experience" priority />
      </a>
      <nav id="menu" ref={nav} className={open ? "nav is-open" : "nav"} aria-label="Main">
        {NAV.map((n) => (
          <a key={n.id} href={`#${n.id}`} aria-current={active === n.id ? "true" : undefined} onClick={follow}>
            {n.label}
          </a>
        ))}
      </nav>
      <a className="btn head-book" href={BOOKING} target="_blank" rel="noopener">Book now</a>
      <button ref={burger} type="button" className="burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
    </header>
  );
}
