// Recipe: TSL Compute Flow-Field (Three.js r187+, WebGPU compute via storage buffers)
// Tens of thousands of particles advected through a 3D noise field entirely on the GPU,
// with an inertial pointer attractor. The CPU only updates two uniforms per frame.
//
// Contract:
//   - Particle count capped per tier: high 32768 (WebGPU), mid 6144 (WebGL 2 backend,
//     where compute runs through transform feedback), low = static CSS gradient (no three.js).
//   - await renderer.init() before the first compute()/render(); alpha: true;
//     DPR capped with Math.min(window.devicePixelRatio, 1.5).
//   - Paused offscreen and in hidden tabs; disposed on unmount; prefers-reduced-motion -> low.
//
// Install: npm i three && npm i -D @types/three
import { useEffect, useRef, useState, type CSSProperties } from "react";

type Tier = "high" | "mid" | "low";
const COUNTS: Record<Exclude<Tier, "low">, number> = { high: 32768, mid: 6144 };

type GpuNavigator = Navigator & { gpu?: { requestAdapter: () => Promise<unknown | null> }; deviceMemory?: number };

async function detectTier(): Promise<Tier> {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "low";
  const nav = navigator as GpuNavigator;
  const constrained = (nav.deviceMemory !== undefined && nav.deviceMemory < 4) || window.matchMedia("(pointer: coarse)").matches;
  if (nav.gpu) {
    try {
      if (await nav.gpu.requestAdapter()) return constrained ? "mid" : "high";
    } catch {
      // fall through to the WebGL 2 probe
    }
  }
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl) return "low";
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return "mid";
}

type Props = {
  className?: string;
  style?: CSSProperties;
  forceTier?: Tier;
  /** Particle colour as a three.js hex number. */
  particleColor?: number;
  /** CSS background used by the static low tier. */
  posterBackground?: string;
};

export default function TslComputeFlowfield({
  className,
  style,
  forceTier,
  particleColor = 0xe8b04a,
  posterBackground = "radial-gradient(60% 60% at 50% 45%, rgb(232 176 74 / 0.22), transparent 70%)",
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
    const count = COUNTS[tier];
    let disposed = false;
    let cleanup: () => void = () => {};

    (async () => {
      const THREE = await import("three/webgpu");
      const { Fn, If, color, deltaTime, float, hash, instanceIndex, instancedArray, mx_noise_vec3, positionLocal, time, uniform, vec3 } = await import("three/tsl");
      if (disposed) return;

      const renderer = new THREE.WebGPURenderer({ antialias: false, alpha: true, forceWebGL: tier === "mid" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.style.display = "block";

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
      camera.position.set(0, 0, 6);

      // Storage buffers: one vec3 per particle for position and velocity.
      const positions = instancedArray(count, "vec3");
      const velocities = instancedArray(count, "vec3");
      const bounds = 2.6;
      const pointer = uniform(new THREE.Vector3(0, 0, 0));
      const pointerStrength = uniform(0);

      // Seed every particle inside a sphere from a per-instance hash.
      const init = Fn(() => {
        const seed = instanceIndex.toFloat();
        const dir = vec3(hash(seed).sub(0.5), hash(seed.add(17.3)).sub(0.5), hash(seed.add(41.9)).sub(0.5)).normalize();
        positions.element(instanceIndex).assign(dir.mul(hash(seed.add(7.1)).mul(bounds)));
        velocities.element(instanceIndex).assign(vec3(0, 0, 0));
      })().compute(count);

      // Advect through curl-like noise, add the pointer attractor, damp, and respawn out-of-bounds particles.
      const update = Fn(() => {
        const p = positions.element(instanceIndex);
        const v = velocities.element(instanceIndex);
        const field = mx_noise_vec3(p.mul(0.55).add(vec3(0, 0, time.mul(0.12)))).mul(0.9);
        const toPointer = pointer.sub(p);
        const attract = toPointer.normalize().mul(pointerStrength).div(toPointer.length().mul(toPointer.length()).add(0.6));
        v.assign(v.add(field.add(attract).mul(deltaTime)).mul(0.975));
        p.assign(p.add(v.mul(deltaTime)));
        If(p.length().greaterThan(bounds), () => {
          const seed = instanceIndex.toFloat().add(time);
          p.assign(vec3(hash(seed).sub(0.5), hash(seed.add(3.7)).sub(0.5), hash(seed.add(9.2)).sub(0.5)).mul(float(bounds).mul(0.6)));
          v.assign(vec3(0, 0, 0));
        });
      })().compute(count);

      // Render: one InstancedMesh (single draw call); each instance reads its position from the storage buffer.
      const geo = new THREE.IcosahedronGeometry(0.011, 0);
      const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      mat.colorNode = color(particleColor);
      mat.positionNode = positionLocal.add(positions.element(instanceIndex));
      const particles = new THREE.InstancedMesh(geo, mat, count);
      particles.frustumCulled = false;
      scene.add(particles);

      await renderer.init();
      if (disposed) {
        particles.dispose(); geo.dispose(); mat.dispose(); renderer.dispose();
        return;
      }
      renderer.compute(init);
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

      // Inertial pointer: project the cursor onto the z = 0 plane, then ease the uniform toward it.
      const ndc = new THREE.Vector2();
      const ray = new THREE.Raycaster();
      const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
      const hit = new THREE.Vector3();
      const target = new THREE.Vector3();
      let active = false;
      const onMove = (e: PointerEvent) => {
        const r = host.getBoundingClientRect();
        ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(ndc, camera);
        if (ray.ray.intersectPlane(plane, hit)) { target.copy(hit); active = true; }
      };
      const onLeave = () => { active = false; };

      let running = false, onScreen = true;
      const frame = () => {
        pointer.value.lerp(target, 0.08);
        pointerStrength.value += ((active ? 2.4 : 0) - pointerStrength.value) * 0.06;
        renderer.compute(update);
        renderer.render(scene, camera);
      };
      const sync = () => {
        const should = !disposed && onScreen && document.visibilityState === "visible";
        if (should === running) return;
        running = should;
        renderer.setAnimationLoop(should ? frame : null);
      };

      const ro = new ResizeObserver(resize);
      ro.observe(host);
      const io = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); });
      io.observe(host);
      document.addEventListener("visibilitychange", sync);
      host.addEventListener("pointermove", onMove, { passive: true });
      host.addEventListener("pointerleave", onLeave);
      sync();

      cleanup = () => {
        renderer.setAnimationLoop(null);
        ro.disconnect();
        io.disconnect();
        document.removeEventListener("visibilitychange", sync);
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerleave", onLeave);
        particles.dispose();
        geo.dispose();
        mat.dispose();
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
  }, [tier, particleColor]);

  return (
    <div
      ref={hostRef}
      className={className}
      style={{ ...style, background: tier === "low" || tier === null ? posterBackground : style?.background }}
      data-tier={tier ?? "detecting"}
      aria-hidden="true"
    />
  );
}
