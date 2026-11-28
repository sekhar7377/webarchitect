"use client";
// Progressive hero: WebGPU -> WebGL 2 -> static SVG poster. Never shows a blank canvas or an uncaught error.
// Budgets: DPR capped at 1.5, paused offscreen (IntersectionObserver) and in hidden tabs (visibilitychange),
// one still frame under prefers-reduced-motion, all GPU resources released on unmount.
import { useEffect, useRef, useState } from "react";

type Mode = "webgpu" | "webgl2" | "poster";
const MAX_DPR = 1.5;

const WGSL = /* wgsl */ `
struct U { t: f32, w: f32, h: f32, pad: f32 };
@group(0) @binding(0) var<uniform> u: U;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  let p = array(vec2f(-1.0, -3.0), vec2f(-1.0, 1.0), vec2f(3.0, 1.0));
  return vec4f(p[i], 0.0, 1.0);
}
@fragment fn fs(@builtin(position) pos: vec4f) -> @location(0) vec4f {
  let uv = pos.xy / vec2f(u.w, u.h);
  let wave = 0.5 + 0.5 * sin(uv.x * 6.0 + u.t * 0.6 + sin(uv.y * 4.0 + u.t * 0.4));
  let a = vec3f(0.93, 0.92, 0.89);
  let b = vec3f(0.36, 0.45, 0.86);
  return vec4f(mix(a, b, wave * (1.0 - uv.y) * 0.85), 1.0);
}`;

const GLSL_VS = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;
const GLSL_FS = `#version 300 es
precision highp float; uniform vec3 u; out vec4 o;
void main() {
  vec2 uv = gl_FragCoord.xy / u.yz; uv.y = 1.0 - uv.y;
  float wave = 0.5 + 0.5 * sin(uv.x * 6.0 + u.x * 0.6 + sin(uv.y * 4.0 + u.x * 0.4));
  o = vec4(mix(vec3(0.93, 0.92, 0.89), vec3(0.36, 0.45, 0.86), wave * (1.0 - uv.y) * 0.85), 1.0);
}`;

export default function ProgressiveHeroCanvas({ label = "Animated brand backdrop" }: { label?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<Mode | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let raf = 0;
    let visible = true;
    let tabVisible = document.visibilityState === "visible";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let draw = null as ((t: number) => void) | null; // cast stops TS narrowing it to `null`
    let cleanupGpu: () => void = () => {};

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    };
    const loop = () => {
      raf = 0;
      if (disposed || !draw) return;
      draw((performance.now() - start) / 1000);
      if (!reduced && visible && tabVisible) raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf && draw && !reduced && visible && tabVisible) raf = requestAnimationFrame(loop); };

    async function initWebGPU(): Promise<boolean> {
      // WebGPU types ship in @webgpu/types; kept loose here so the starter has no extra dependency.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const gpu = (navigator as Navigator & { gpu?: any }).gpu;
      if (!gpu || !canvas) return false;
      const adapter = await gpu.requestAdapter();
      if (!adapter || disposed) return false;
      const device = await adapter.requestDevice();
      if (disposed) { device.destroy(); return false; }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const ctx = canvas.getContext("webgpu") as any;
      if (!ctx) { device.destroy(); return false; }
      const format = gpu.getPreferredCanvasFormat();
      ctx.configure({ device, format, alphaMode: "opaque" });
      const shader = device.createShaderModule({ code: WGSL });
      const pipeline = device.createRenderPipeline({
        layout: "auto",
        vertex: { module: shader, entryPoint: "vs" },
        fragment: { module: shader, entryPoint: "fs", targets: [{ format }] },
        primitive: { topology: "triangle-list" },
      });
      const ubo = device.createBuffer({ size: 16, usage: 0x40 /* UNIFORM */ | 0x08 /* COPY_DST */ });
      const bind = device.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: ubo } }] });
      draw = (t) => {
        device.queue.writeBuffer(ubo, 0, new Float32Array([t, canvas.width, canvas.height, 0]));
        const enc = device.createCommandEncoder();
        const pass = enc.beginRenderPass({ colorAttachments: [{ view: ctx.getCurrentTexture().createView(), loadOp: "clear", storeOp: "store", clearValue: { r: 0, g: 0, b: 0, a: 1 } }] });
        pass.setPipeline(pipeline); pass.setBindGroup(0, bind); pass.draw(3); pass.end();
        device.queue.submit([enc.finish()]);
      };
      cleanupGpu = () => { ubo.destroy(); ctx.unconfigure?.(); device.destroy(); };
      return true;
    }

    function initWebGL2(): boolean {
      const gl = canvas!.getContext("webgl2", { antialias: false, powerPreference: "low-power" });
      if (!gl) return false;
      const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
      const prog = gl.createProgram()!;
      const vs = sh(gl.VERTEX_SHADER, GLSL_VS), fs = sh(gl.FRAGMENT_SHADER, GLSL_FS);
      gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -3, -1, 1, 3, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const uLoc = gl.getUniformLocation(prog, "u");
      draw = (t) => { gl.viewport(0, 0, canvas!.width, canvas!.height); gl.useProgram(prog); gl.uniform3f(uLoc, t, canvas!.width, canvas!.height); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      cleanupGpu = () => { gl.deleteBuffer(buf); gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs); gl.getExtension("WEBGL_lose_context")?.loseContext(); };
      return true;
    }

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); });
    const onVis = () => { tabVisible = document.visibilityState === "visible"; kick(); };
    const ro = new ResizeObserver(() => { resize(); if (reduced && draw) draw(0); });

    (async () => {
      resize();
      let chosen: Mode = "poster";
      try { if (await initWebGPU()) chosen = "webgpu"; } catch { /* fall through */ }
      if (chosen === "poster" && !disposed) { try { if (initWebGL2()) chosen = "webgl2"; } catch { /* poster */ } }
      if (disposed) { cleanupGpu(); return; }
      setMode(chosen);
      if (chosen === "poster") return;
      io.observe(canvas); ro.observe(canvas);
      document.addEventListener("visibilitychange", onVis);
      if (reduced) draw?.(0); else kick();
    })();

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      cleanupGpu();
    };
  }, []);

  return (
    <div className="hero-canvas" data-render-mode={mode ?? "loading"}>
      {/* Poster is always in the DOM underneath: it is the LCP-safe first paint and the final fallback. */}
      <svg className="hero-poster" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
        <defs>
          <linearGradient id="hero-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="oklch(0.95 0.01 90)" />
            <stop offset="1" stopColor="oklch(0.62 0.13 265)" />
          </linearGradient>
        </defs>
        <rect width="1200" height="600" fill="url(#hero-g)" />
      </svg>
      <canvas ref={canvasRef} aria-hidden="true" hidden={mode === "poster"} />
    </div>
  );
}
