// Signature hero: a real-time Three.js WebGPURenderer + TSL architectural monolith.
//   Outer translucent faceted shell = the Human Layer (fresnel glass + wire edges, splits apart on scroll)
//   Inner pulsing golden lattice    = the Agent Execution Lattice (instanced, per-instance TSL pulse)
// Tiering: high = WebGPU, mid = forced WebGL 2 backend + reduced geometry, low = StaticMonolith (handled by parent).
// Budgets: DPR <= 1.5 (1.25 on mid), loop paused offscreen and in hidden tabs, every GPU resource disposed on unmount.
import { useEffect, useRef, useState } from "react";
import * as THREE from "three/webgpu";
import { abs, cameraPosition, color, dot, float, hash, instanceIndex, mix, normalWorld, normalize, positionWorld, pow, sin, time, uniform } from "three/tsl";
import type { Tier } from "../lib/tier";
import { scrollState } from "../lib/motion";
import { StaticLayer } from "./StaticMonolith";

type Props = { tier: Exclude<Tier, "low">; reason: string };

function buildMonolith(tier: Props["tier"]) {
  const R = 1.55;
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(x: T) => (disposables.push(x), x);

  const root = new THREE.Group();

  // Human Layer: faceted hemispheres with a TSL fresnel rim (bright at grazing angles, clear face-on).
  const viewDir = normalize(cameraPosition.sub(positionWorld));
  const fresnel = pow(float(1).sub(abs(dot(normalWorld, viewDir))), 2.2);
  const shellMat = track(new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  shellMat.colorNode = color(0xf3e6c8);
  shellMat.opacityNode = fresnel.mul(0.34).add(0.02);
  const edgeMat = track(new THREE.LineBasicNodeMaterial({ color: 0xcfc6b0, transparent: true, opacity: 0.3, depthWrite: false }));
  const seg = tier === "high" ? [7, 4] : [6, 3]; // low poly on purpose: crisp architectural facets, not a globe
  const makeHalf = (top: boolean) => {
    const g = new THREE.Group();
    const geo = track(new THREE.SphereGeometry(R, seg[0], seg[1], 0, Math.PI * 2, top ? 0 : Math.PI / 2, Math.PI / 2));
    g.add(new THREE.Mesh(geo, shellMat));
    g.add(new THREE.LineSegments(track(new THREE.EdgesGeometry(geo, 1)), edgeMat));
    return g;
  };
  const upper = makeHalf(true), lower = makeHalf(false);
  root.add(upper, lower);

  // Agent Execution Lattice: instanced cubes on an octahedral grid, each pulsing on its own phase (TSL hash of instanceIndex).
  const step = tier === "high" ? 0.3 : 0.42;
  const pts: THREE.Vector3[] = [];
  const n = Math.floor(1.05 / step);
  for (let x = -n; x <= n; x++) for (let y = -n; y <= n; y++) for (let z = -n; z <= n; z++)
    if (Math.abs(x) + Math.abs(y) + Math.abs(z) <= n) pts.push(new THREE.Vector3(x * step, y * step, z * step));
  const uPulse = uniform(0.55);
  const latticeMat = track(new THREE.MeshBasicNodeMaterial({ blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  const pulse = sin(time.mul(2.2).add(hash(instanceIndex).mul(6.2832))).mul(0.5).add(0.5);
  latticeMat.colorNode = mix(color(0x5a3c0e), color(0xffd27a), pulse.mul(uPulse).add(0.15));
  const cube = track(new THREE.BoxGeometry(0.06, 0.06, 0.06));
  const lattice = new THREE.InstancedMesh(cube, latticeMat, pts.length);
  const m = new THREE.Matrix4();
  pts.forEach((p, i) => lattice.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)));
  const links: number[] = [];
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++)
    if (Math.abs(pts[i].distanceTo(pts[j]) - step) < 1e-4) links.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
  const linkGeo = track(new THREE.BufferGeometry());
  linkGeo.setAttribute("position", new THREE.Float32BufferAttribute(links, 3));
  const linkMat = track(new THREE.LineBasicNodeMaterial({ color: 0xe8b04a, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false }));
  const core = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.26, 0)), track(new THREE.MeshBasicNodeMaterial({ color: 0xffcf6a })));
  const latticeGroup = new THREE.Group();
  latticeGroup.add(lattice, new THREE.LineSegments(linkGeo, linkMat), core);
  root.add(latticeGroup);

  // Orbiting dust: depth cues; fewer on mid tier.
  const dustCount = tier === "high" ? 420 : 140;
  const dustMat = track(new THREE.MeshBasicNodeMaterial({ color: 0xf3f1ec, transparent: true, opacity: 0.45, depthWrite: false }));
  const dust = new THREE.InstancedMesh(track(new THREE.BoxGeometry(0.014, 0.014, 0.014)), dustMat, dustCount);
  for (let i = 0; i < dustCount; i++) {
    const a = Math.random() * Math.PI * 2, r = 2.1 + Math.random() * 1.5, y = (Math.random() - 0.5) * 2.4;
    dust.setMatrixAt(i, m.makeTranslation(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  root.add(dust);

  return { root, upper, lower, latticeGroup, core, dust, uPulse, dispose: () => disposables.forEach((d) => d.dispose()) };
}

const smoothstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export default function SpatialCoreCanvas({ tier, reason }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (failed) return;
    const host = hostRef.current!;
    const track = document.getElementById("spatial-track");
    let disposed = false, running = false, onScreen = true;
    // The tier detector already sends reduced-motion visitors to the static layer; this guard also covers
    // a forced ?tier= so prefers-reduced-motion is always honoured: one still frame, no loop.
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGPURenderer({ antialias: tier === "high", alpha: true, forceWebGL: tier === "mid" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier === "high" ? 1.5 : 1.25));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute("aria-hidden", "true");
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
    const mono = buildMonolith(tier);
    scene.add(mono.root);

    let backend = "INIT";
    const setPill = (fps: number | null) => {
      if (!pillRef.current) return;
      pillRef.current.textContent = `RENDERER: ${backend}${backend.startsWith("WEBGPU") ? " · TSL" : " · TSL→GLSL"} · TIER: ${tier.toUpperCase()}${fps !== null ? ` · ${fps} FPS` : ""}`;
    };

    const resize = () => {
      const w = host.clientWidth, h = host.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    };

    // Pointer inertia (fine pointers only; touch scrolls natively).
    const target = { x: 0, y: 0 }, rot = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; target.x = (e.clientX / innerWidth) * 2 - 1; target.y = (e.clientY / innerHeight) * 2 - 1; };

    let smoothP = 0, frames = 0, lastFpsAt = performance.now(), last = performance.now(), spin = 0;
    const frame = () => {
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      frames++;
      if (now - lastFpsAt > 500) { setPill(Math.round((frames * 1000) / (now - lastFpsAt))); frames = 0; lastFpsAt = now; }
      smoothP += (scrollState.progress - smoothP) * 0.08;
      rot.x += (target.y * 0.3 - rot.x) * 0.05; rot.y += (target.x * 0.45 - rot.y) * 0.05;
      spin += dt * 0.12;
      const wide = camera.aspect > 1.05;
      const split = smoothstep(0.22, 0.72, smoothP);
      mono.root.position.set(wide ? 2.05 - smoothP * 0.3 : 0, wide ? 0 : 1.0 - smoothP * 0.55, 0);
      mono.root.scale.setScalar(wide ? 0.92 : Math.min(0.72, camera.aspect * 1.25));
      mono.root.rotation.set(rot.x + Math.sin(smoothP * Math.PI) * 0.35, spin + smoothP * Math.PI * 1.6 + rot.y, 0);
      mono.upper.position.y = split * 1.15; mono.upper.rotation.y = split * 0.9;
      mono.lower.position.y = -split * 1.15; mono.lower.rotation.y = -split * 0.9;
      mono.latticeGroup.scale.setScalar(1 + split * 0.28);
      mono.latticeGroup.rotation.y = -spin * 1.6;
      mono.core.rotation.set(spin * 2, spin * 3, 0);
      mono.dust.rotation.y = spin * 0.5;
      mono.uPulse.value = 0.5 + split * 0.5;
      camera.position.set(0, 0, 7.2 - smoothP * 2.1);
      camera.lookAt(mono.root.position.x * 0.35, mono.root.position.y * 0.5, 0);
      renderer.render(scene, camera);
    };
    const sync = () => {
      if (reduced) { if (!disposed) frame(); return; }
      const should = !disposed && onScreen && document.visibilityState === "visible";
      if (should !== running) { running = should; renderer.setAnimationLoop(should ? frame : null); if (should) last = performance.now(); }
    };

    const ro = new ResizeObserver(resize);
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); });
    const onVis = () => sync();

    renderer.init().then(() => {
      if (disposed) return;
      const b = renderer.backend as { isWebGPUBackend?: boolean };
      backend = b.isWebGPUBackend ? "WEBGPU" : "WEBGL2 FALLBACK";
      host.dataset.renderer = b.isWebGPUBackend ? "webgpu" : "webgl2";
      host.appendChild(renderer.domElement);
      resize(); ro.observe(host);
      if (track) io.observe(track);
      document.addEventListener("visibilitychange", onVis);
      window.addEventListener("pointermove", onPointer, { passive: true });
      setPill(null);
      sync();
    }).catch(() => { if (!disposed) setFailed(true); });

    return () => {
      disposed = true;
      renderer.setAnimationLoop(null);
      ro.disconnect(); io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onPointer);
      mono.dispose();
      mono.root.traverse((o) => { if (o instanceof THREE.InstancedMesh) o.dispose(); });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [tier, failed]);

  if (failed) return <StaticLayer reason="GPU init failed" />;
  return (
    <div ref={hostRef} className="spatial-host" data-tier={tier} data-reason={reason}>
      <span ref={pillRef} className="telemetry" role="status" aria-live="off">RENDERER: STARTING · TIER: {tier.toUpperCase()}</span>
    </div>
  );
}
