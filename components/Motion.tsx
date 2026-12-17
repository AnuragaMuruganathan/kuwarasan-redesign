"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { SHAPES, type ShapeName } from "@/lib/shapes";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export default function Motion() {
  useGSAP((_, contextSafe) => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const win = window as unknown as { lenis?: Lenis };
      const lenis = new Lenis({ lerp: 0.11 });
      win.lenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      let idle = 0, dir = 1;
      // One owner for in-page links: the native jump is cancelled so it cannot fight the glide.
      const onAnchor = (e: MouseEvent) => {
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const hash = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]')?.hash;
        const el = hash && document.getElementById(hash.slice(1));
        if (!el) return;
        e.preventDefault();
        clearTimeout(idle);
        if (location.hash !== hash) history.pushState(null, "", hash);
        const head = document.querySelector<HTMLElement>(".head")!.offsetHeight;
        lenis.scrollTo(Math.max(0, Math.round(el.getBoundingClientRect().top + scrollY - head)), { duration: 1.3 });
        el.tabIndex = -1;
        el.focus({ preventScroll: true });
      };
      document.addEventListener("click", onAnchor);

      // After a wheel gesture ends close to a section, settle onto it, so one whole section
      // fills the screen. Only where every section is exactly one screen tall.
      const canSettle = matchMedia("(min-width: 1100px) and (min-height: 700px) and (pointer: fine)");
      const settle = () => {
        if (!canSettle.matches || lenis.isStopped) return;
        const head = document.querySelector<HTMLElement>(".head")!.offsetHeight;
        const view = innerHeight - head;
        let best = Infinity;
        document.querySelectorAll<HTMLElement>("main > section").forEach((s) => {
          const r = s.getBoundingClientRect();
          for (const d of [r.top - head, r.bottom - innerHeight]) if (Math.abs(d) < Math.abs(best)) best = d;
        });
        // forward generously, backward only a touch, so slow scrolling is never undone
        const reach = best * dir > 0 ? view * 0.24 : 50;
        if (Math.abs(best) > 1 && Math.abs(best) < reach) lenis.scrollTo(scrollY + best, { duration: 0.7 });
      };
      const onWheel = (e: WheelEvent) => { dir = Math.sign(e.deltaY) || dir; clearTimeout(idle); idle = window.setTimeout(settle, 420); };
      addEventListener("wheel", onWheel, { passive: true });

      // Headings surface line by line.
      const heads = contextSafe!(() => {
        gsap.utils.toArray<HTMLElement>("main h2").forEach((h) => {
          SplitText.create(h, {
            type: "lines", mask: "lines", linesClass: "ln", autoSplit: true, aria: "none",
            onSplit: (s) => gsap.from(s.lines, {
              yPercent: 125, duration: 1, stagger: 0.09, ease: "power4.out",
              scrollTrigger: { trigger: h, start: "top 90%", once: true },
            }),
          });
        });
      });
      let live = true;
      document.fonts.ready.then(() => { if (live) heads(); });

      // Photographs open from a roofline to a full frame as they scroll in.
      gsap.utils.toArray<HTMLElement>("[data-open]").forEach((el) => {
        gsap.fromTo(el, { clipPath: SHAPES[el.dataset.open as ShapeName] }, {
          clipPath: SHAPES.rect, ease: "none",
          scrollTrigger: { trigger: el.closest("section"), start: "top 85%", end: "top 25%", scrub: 0.5 },
        });
      });
      // Terraced ground drifts more slowly than the page.
      gsap.utils.toArray<HTMLElement>(".terraces").forEach((el) => {
        gsap.fromTo(el, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
      });
      // The chapel settles into its roofline as you approach it.
      gsap.fromTo(".chapel img", { scale: 1.16 }, { scale: 1, ease: "none", scrollTrigger: { trigger: "#wedding", start: "top bottom", end: "top top+=76", scrub: 0.4 } });

      return () => {
        live = false;
        clearTimeout(idle);
        removeEventListener("wheel", onWheel);
        document.removeEventListener("click", onAnchor);
        gsap.ticker.remove(tick);
        lenis.destroy();
        delete win.lenis;
      };
    });
    return () => mm.revert();
  });
  return null;
}
