// Recipe: Scroll Camera Rail (GSAP ScrollTrigger + Lenis + Three.js r187+ WebGPU)
// The camera flies along a CatmullRomCurve3 spline through a 3D scene while five narrative
// sections scroll past. Scroll progress drives the camera; nothing animates on its own.
//
// Contract:
//   - Lenis smooth scroll ONLY on desktop fine pointers; touch devices keep native scrolling.
//   - prefers-reduced-motion: no Lenis, no scrub easing (camera jumps with scroll), no idle motion.
//   - Fixed canvas sits at z-index 0; the narrative is position: relative; z-index: 1 above it.
//   - await renderer.init() before render; alpha: true; DPR capped at 1.5; paused offscreen
//     and in hidden tabs; everything disposed on unmount.
//
// Install: npm i three gsap lenis && npm i -D @types/three
import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import * as THREE from "three/webgpu";

gsap.registerPlugin(ScrollTrigger);

export type RailSection = { id: string; eyebrow: string; title: string; body: string };

type Props = {
  sections: RailSection[]; // designed for 5; works for any count >= 2
  /** Accent colour for the scene, as a three.js hex number. */
  accent?: number;
  /** Structure colour, as a three.js hex number. */
  structure?: number;
};

const sectionStyle: CSSProperties = {
  minHeight: "100svh",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  maxWidth: "min(460px, 100%)",
  padding: "0 24px",
};

export default function ScrollCameraRail({ sections, accent = 0xe8b04a, structure = 0xcfc6b0 }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current, host = canvasHostRef.current;
    if (!track || !host) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const smooth = !reduced && window.matchMedia("(pointer: fine)").matches;
    let disposed = false;

    // --- Scene: an architectural colonnade the camera threads through. ---
    const renderer = new THREE.WebGPURenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.domElement.setAttribute("aria-hidden", "true");
    renderer.domElement.style.display = "block";
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 120);

    const pillarGeo = new THREE.BoxGeometry(0.35, 4, 0.35);
    const pillarMat = new THREE.MeshStandardNodeMaterial({ color: structure, roughness: 0.55, metalness: 0.1 });
    const pillars = new THREE.InstancedMesh(pillarGeo, pillarMat, 24);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 24; i++) {
      const side = i % 2 === 0 ? -1.8 : 1.8;
      pillars.setMatrixAt(i, m.makeTranslation(side, 0, -i * 1.6));
    }
    pillars.instanceMatrix.needsUpdate = true;
    const coreGeo = new THREE.OctahedronGeometry(0.6, 0);
    const coreMat = new THREE.MeshStandardNodeMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.6, roughness: 0.3, metalness: 0.4 });
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.position.set(0, 0, -36);
    // 3-point studio light: warm key, cool fill, rim from behind.
    const key = new THREE.DirectionalLight(0xffe2b8, 2.2);
    key.position.set(4, 5, 3);
    const fill = new THREE.DirectionalLight(0xbcd2ff, 0.5);
    fill.position.set(-5, 1, 2);
    const rim = new THREE.DirectionalLight(0xffffff, 1.4);
    rim.position.set(0, 3, -40);
    scene.add(pillars, core, key, fill, rim, new THREE.AmbientLight(0xffffff, 0.08));

    // Camera rail and look-at rail: both splines sampled with the same progress value.
    const rail = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.4, 6), new THREE.Vector3(-1, 0.2, -6), new THREE.Vector3(1, -0.2, -16),
      new THREE.Vector3(-0.6, 0.3, -26), new THREE.Vector3(0, 0, -31),
    ]);
    const look = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, -4), new THREE.Vector3(0, 0, -14), new THREE.Vector3(0, 0, -24),
      new THREE.Vector3(0, 0, -34), new THREE.Vector3(0, 0, -36),
    ]);
    const state = { progress: 0 };
    const pos = new THREE.Vector3(), at = new THREE.Vector3();
    const place = () => {
      rail.getPointAt(state.progress, pos);
      look.getPointAt(state.progress, at);
      camera.position.copy(pos);
      camera.lookAt(at);
    };

    const resize = () => {
      const w = host.clientWidth || 1, h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    let running = false, onScreen = true;
    const frame = () => {
      place();
      if (!reduced) core.rotation.y += 0.004;
      renderer.render(scene, camera);
    };
    const sync = () => {
      const should = !disposed && onScreen && document.visibilityState === "visible";
      if (should === running) return;
      running = should;
      renderer.setAnimationLoop(should ? frame : null);
    };
    const ro = new ResizeObserver(resize);
    const io = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); });

    // --- Scroll: Lenis (desktop only) drives ScrollTrigger; ScrollTrigger drives the rail. ---
    let lenis: Lenis | null = null;
    const tick = (t: number) => lenis?.raf(t * 1000);
    if (smooth) {
      lenis = new Lenis({ lerp: 0.1 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }
    const ctx = gsap.context(() => {
      gsap.to(state, {
        progress: 1,
        ease: "none",
        scrollTrigger: { trigger: track, start: "top top", end: "bottom bottom", scrub: reduced ? true : 1.1 },
      });
      gsap.utils.toArray<HTMLElement>("[data-rail-section]", track).forEach((el) => {
        if (reduced) return;
        gsap.from(el.children, {
          opacity: 0, y: 24, duration: 1, ease: "power3.out", stagger: 0.08,
          scrollTrigger: { trigger: el, start: "top 70%" },
        });
      });
    }, track);

    renderer.init().then(() => {
      if (disposed) return;
      host.appendChild(renderer.domElement);
      resize();
      ro.observe(host);
      io.observe(track);
      document.addEventListener("visibilitychange", sync);
      sync();
    }).catch(() => {
      host.dataset.renderer = "unavailable"; // the narrative still reads fine without the scene
    });

    return () => {
      disposed = true;
      renderer.setAnimationLoop(null);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis?.destroy();
      pillars.dispose();
      pillarGeo.dispose();
      pillarMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [accent, structure]);

  return (
    <div ref={trackRef} style={{ position: "relative" }}>
      <div ref={canvasHostRef} style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }} />
      <div style={{ position: "relative", zIndex: 1 }}>
        {sections.map((s) => (
          <section key={s.id} id={s.id} data-rail-section aria-labelledby={`${s.id}-title`} style={sectionStyle}>
            <p style={{ margin: 0, fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase" }}>{s.eyebrow}</p>
            <h2 id={`${s.id}-title`} style={{ margin: "12px 0", fontSize: "clamp(32px, 4.4vw, 54px)", lineHeight: 1.05 }}>{s.title}</h2>
            <p style={{ margin: 0 }}>{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
