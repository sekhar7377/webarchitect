// Lenis (desktop fine pointers only; touch keeps native scrolling) + GSAP ScrollTrigger choreography.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { prefersReducedMotion } from "./tier";

gsap.registerPlugin(ScrollTrigger);

// Shared, mutable scroll state read by the WebGPU render loop every frame (no React re-renders).
export const scrollState = { progress: 0, stage: 0 };

export function setupMotion(): () => void {
  const reduced = prefersReducedMotion();
  const smooth = !reduced && matchMedia("(pointer: fine)").matches;
  let lenis: Lenis | null = null;
  const tick = (t: number) => lenis?.raf(t * 1000);

  if (smooth) {
    lenis = new Lenis({ lerp: 0.1, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
  }

  const ctx = gsap.context(() => {
    // 0 -> 1 across hero + the six architecture stages: drives orbit, zoom and the split of the monolith.
    ScrollTrigger.create({
      trigger: "#spatial-track",
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => { scrollState.progress = self.progress; },
    });
    gsap.utils.toArray<HTMLElement>(".stage").forEach((el, i) => {
      ScrollTrigger.create({
        trigger: el, start: "top 62%", end: "bottom 62%",
        toggleClass: { targets: el, className: "is-active" },
        onToggle: (s) => { if (s.isActive) scrollState.stage = i; },
      });
    });
    // The fixed 3D layer fades out once the narrative ends; plain HTML sections follow.
    gsap.to(".spatial-stage", {
      opacity: 0, ease: "none",
      scrollTrigger: { trigger: "#spatial-track", start: "bottom 95%", end: "bottom 35%", scrub: true },
    });
    if (!reduced) {
      gsap.from(".hero-line > span", { yPercent: 110, duration: 1.15, ease: "expo.out", stagger: 0.08, delay: 0.1 });
      gsap.from(".hero-fade", { opacity: 0, y: 16, duration: 0.9, ease: "power2.out", stagger: 0.08, delay: 0.45 });
    }
  });

  const refresh = () => ScrollTrigger.refresh();
  document.fonts?.ready.then(refresh);

  return () => {
    ctx.revert();
    gsap.ticker.remove(tick);
    lenis?.destroy();
    scrollState.progress = 0;
  };
}
