// Recipe: TSL Monolith Hero (Three.js r187+, three/webgpu + three/tsl)
// A Fresnel glass "human layer" shell around a pulsing instanced "agent lattice".
//
// Contract:
//   - 3 tiers: high = WebGPU, mid = WebGL 2 backend (forceWebGL) with reduced geometry,
//     low = static SVG. The low tier (and prefers-reduced-motion) never downloads three.js:
//     three is loaded with dynamic import() only for high/mid.
//   - await renderer.init() before the first render(); alpha: true so tone mapping never
//     tints the page background; DPR capped with Math.min(window.devicePixelRatio, 1.5).
//   - Render loop paused offscreen (IntersectionObserver) and in hidden tabs (visibilitychange).
//   - Every geometry, material, instanced mesh and the renderer are disposed on unmount.
//
// Install: npm i three && npm i -D @types/three
// Usage:   <TslMonolithHero className="hero-canvas" />  (give the wrapper a size, e.g. 100vw x 100svh)
import { useEffect, useRef, useState, type CSSProperties } from "react";

export type Tier = "high" | "mid" | "low";

type GpuNavigator = Navigator & {
  gpu?: { requestAdapter: () => Promise<unknown | null> };
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

export async function detectTier(): Promise<Tier> {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "low";
  const nav = navigator as GpuNavigator;
  if (nav.connection?.saveData) return "low";
  const constrained = (nav.deviceMemory !== undefined && nav.deviceMemory < 4) || window.matchMedia("(pointer: coarse)").matches;
  if (nav.gpu) {
    try {
      const adapter = await nav.gpu.requestAdapter();
      if (adapter) return constrained ? "mid" : "high";
    } catch {
      // fall through to the WebGL 2 probe
    }
  }
  const gl = document.createElement("canvas").getContext("webgl2");
  if (gl) {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return "mid";
  }
  return "low";
}

/** Low tier: the same composition as crisp static SVG. No render loop, no three.js download. */
export function MonolithPoster({ label }: { label: string }) {
  const lattice: Array<[number, number]> = [];
  for (let y = -3; y <= 3; y++) {
    for (let x = -3; x <= 3; x++) {
      if (Math.abs(x) + Math.abs(y) <= 3) lattice.push([300 + x * 34 + y * 17, 300 + y * 30]);
    }
  }
  return (
    <svg viewBox="0 0 600 600" role="img" aria-label={label} style={{ width: "100%", height: "100%" }}>
      <defs>
        <radialGradient id="mono-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="currentColor" stopOpacity=".25" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="300" cy="300" r="250" fill="url(#mono-glow)" />
      <g fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth="1.2">
        <polygon points="300,70 499,185 499,415 300,530 101,415 101,185" />
        <polygon points="300,120 456,210 456,390 300,480 144,390 144,210" strokeOpacity=".2" />
      </g>
      <g fill="currentColor">
        {lattice.map(([x, y], i) => (
          <rect key={i} x={x - 4} y={y - 4} width="8" height="8" opacity={0.45 + ((i * 37) % 10) / 20} />
        ))}
      </g>
    </svg>
  );
}

type Props = {
  className?: string;
  style?: CSSProperties;
  /** Force a tier (useful for QA screenshots of every path). */
  forceTier?: Tier;
  /** Accessible description of the scene. */
  label?: string;
  /** Shell rim colour and lattice colours as hex numbers (three.js colour values). */
  shellColor?: number;
  latticeDim?: number;
  latticeBright?: number;
};

export default function TslMonolithHero({
  className,
  style,
  forceTier,
  label = "A translucent faceted shell around a pulsing golden lattice",
  shellColor = 0xf3e6c8,
  latticeDim = 0x5a3c0e,
  latticeBright = 0xffd27a,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [tier, setTier] = useState<Tier | null>(forceTier ?? null);

  useEffect(() => {
    if (forceTier) return;
    let alive = true;
    detectTier().then((t) => { if (alive) setTier(t); });
    return () => { alive = false; };
  }, [forceTier]);

  useEffect(() => {
    if (tier === null || tier === "low") return;
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let cleanup: () => void = () => {};

    (async () => {
      const THREE = await import("three/webgpu");
      const { abs, cameraPosition, color, dot, float, hash, instanceIndex, mix, normalWorld, normalize, positionWorld, pow, sin, time, uniform } = await import("three/tsl");
      if (disposed) return;

      const renderer = new THREE.WebGPURenderer({ antialias: tier === "high", alpha: true, forceWebGL: tier === "mid" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.style.display = "block";

      const scene = new THREE.Scene();
      // 35° vertical FOV ≈ a 38 mm lens: product framing without wide-angle distortion.
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
      camera.position.set(0, 0, 7);

      const geometries: Array<{ dispose: () => void }> = [];
      const materials: Array<{ dispose: () => void }> = [];

      // Human layer: low-poly shell with a TSL Fresnel rim (clear face-on, bright at grazing angles).
      const viewDir = normalize(cameraPosition.sub(positionWorld));
      const fresnel = pow(float(1).sub(abs(dot(normalWorld, viewDir))), 2.2);
      const shellMat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
      shellMat.colorNode = color(shellColor);
      shellMat.opacityNode = fresnel.mul(0.34).add(0.02);
      const shellGeo = new THREE.IcosahedronGeometry(1.55, tier === "high" ? 1 : 0);
      const shell = new THREE.Mesh(shellGeo, shellMat);
      const edgeGeo = new THREE.EdgesGeometry(shellGeo, 1);
      const edgeMat = new THREE.LineBasicNodeMaterial({ color: shellColor, transparent: true, opacity: 0.28, depthWrite: false });
      const edges = new THREE.LineSegments(edgeGeo, edgeMat);
      geometries.push(shellGeo, edgeGeo);
      materials.push(shellMat, edgeMat);

      // Agent lattice: one InstancedMesh (a single draw call), each instance pulsing on its own phase.
      const step = tier === "high" ? 0.3 : 0.42;
      const n = Math.floor(1.05 / step);
      const points: Array<[number, number, number]> = [];
      for (let x = -n; x <= n; x++) for (let y = -n; y <= n; y++) for (let z = -n; z <= n; z++) {
        if (Math.abs(x) + Math.abs(y) + Math.abs(z) <= n) points.push([x * step, y * step, z * step]);
      }
      const pulseStrength = uniform(0.6);
      const latticeMat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      const pulse = sin(time.mul(2.2).add(hash(instanceIndex).mul(6.2832))).mul(0.5).add(0.5);
      latticeMat.colorNode = mix(color(latticeDim), color(latticeBright), pulse.mul(pulseStrength).add(0.15));
      const cubeGeo = new THREE.BoxGeometry(0.06, 0.06, 0.06);
      const lattice = new THREE.InstancedMesh(cubeGeo, latticeMat, points.length);
      const m = new THREE.Matrix4();
      points.forEach(([x, y, z], i) => lattice.setMatrixAt(i, m.makeTranslation(x, y, z)));
      lattice.instanceMatrix.needsUpdate = true;
      geometries.push(cubeGeo);
      materials.push(latticeMat);

      const root = new THREE.Group();
      root.add(shell, edges, lattice);
      scene.add(root);

      await renderer.init();
      if (disposed) {
        lattice.dispose();
        geometries.forEach((g) => g.dispose());
        materials.forEach((mat) => mat.dispose());
        renderer.dispose();
        return;
      }
      host.appendChild(renderer.domElement);

      const resize = () => {
        const w = host.clientWidth || 1, h = host.clientHeight || 1;
        renderer.setSize(w, h, false);
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();

      // Pointer inertia on fine pointers only; touch devices scroll natively.
      const target = { x: 0, y: 0 }, rot = { x: 0, y: 0 };
      const onPointer = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        target.x = (e.clientX / window.innerWidth) * 2 - 1;
        target.y = (e.clientY / window.innerHeight) * 2 - 1;
      };

      let last = performance.now(), spin = 0, running = false, onScreen = true;
      const frame = () => {
        const now = performance.now();
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        spin += dt * 0.15;
        rot.x += (target.y * 0.3 - rot.x) * 0.05;
        rot.y += (target.x * 0.45 - rot.y) * 0.05;
        root.rotation.set(rot.x, spin + rot.y, 0);
        lattice.rotation.y = -spin * 1.6;
        renderer.render(scene, camera);
      };
      const sync = () => {
        const should = !disposed && onScreen && document.visibilityState === "visible";
        if (should === running) return;
        running = should;
        if (should) last = performance.now();
        renderer.setAnimationLoop(should ? frame : null);
      };

      const ro = new ResizeObserver(resize);
      ro.observe(host);
      const io = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); });
      io.observe(host);
      document.addEventListener("visibilitychange", sync);
      window.addEventListener("pointermove", onPointer, { passive: true });
      sync();

      cleanup = () => {
        renderer.setAnimationLoop(null);
        ro.disconnect();
        io.disconnect();
        document.removeEventListener("visibilitychange", sync);
        window.removeEventListener("pointermove", onPointer);
        lattice.dispose();
        geometries.forEach((g) => g.dispose());
        materials.forEach((mat) => mat.dispose());
        renderer.dispose();
        renderer.domElement.remove();
      };
    })().catch(() => {
      if (!disposed) setTier("low");
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, [tier, shellColor, latticeDim, latticeBright]);

  return (
    <div ref={hostRef} className={className} style={style} data-tier={tier ?? "detecting"}>
      {(tier === null || tier === "low") && <MonolithPoster label={label} />}
    </div>
  );
}
