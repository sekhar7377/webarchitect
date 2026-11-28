// Deterministic future-web lint rules. Zero dependencies.
// Shared by: server.mjs (lint_architecture tool), hooks/scripts/lint-future-web.mjs (PostToolUse hook)
// and scripts/verify-v4.mjs. One rule set, three entry points, so they can never disagree.

// Code that actually animates (imports and calls), not words inside strings or docs.
const MOTION_MARKERS = /from\s+["'](gsap|gsap\/\w+|lenis|framer-motion|motion\/react|@react-three\/fiber)["']|import\(\s*["']three\/webgpu["']\s*\)|new\s+(\w+\.)?(WebGPURenderer|WebGLRenderer)\s*\(|requestAnimationFrame\s*\(|setAnimationLoop\s*\(|useFrame\s*\(|gsap\.(to|from|fromTo|timeline)\s*\(/;
const REDUCED_MOTION = /prefers-reduced-motion|prefersReducedMotion|useReducedMotion|reducedMotion/;
const CANVAS_MARKERS = /\b(WebGPURenderer|WebGLRenderer|getContext\(\s*["'](webgl2?|webgpu|2d)["']|<canvas|setPixelRatio)\b/;
const HEX = /(^|[\s"'`(:,=])#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b/;
const PLACEHOLDER = /\b(TODO|FIXME|XXX)\b|goes here|placeholder (code|stub|implementation)|\bstub\b|implement (this|me|later)|rest of (the )?(code|implementation)/i;

const base = (f) => f.replace(/\\/g, "/").split("/").pop() ?? f;
const ext = (f) => (base(f).match(/\.[^.]+$/)?.[0] ?? "").toLowerCase();
const isCode = (f) => [".ts", ".tsx", ".js", ".jsx", ".mjs"].includes(ext(f));
const isComponent = (f) => [".tsx", ".jsx"].includes(ext(f));
const isCss = (f) => [".css", ".scss"].includes(ext(f));

/** Returns the comment text on a line, or null when the line has no comment. */
function commentOf(line) {
  const m = line.match(/\/\/(.*)$|\/\*(.*?)(\*\/|$)|\{\s*\/\*(.*?)\*\/\s*\}|<!--(.*?)(-->|$)/);
  if (!m) return null;
  // ignore `//` inside URLs such as https://...
  if (m[1] !== undefined && /[a-z]:$/i.test(line.slice(0, m.index))) return null;
  return m[1] ?? m[2] ?? m[4] ?? m[5] ?? "";
}

function semver(spec) {
  const m = String(spec).match(/(\d+)\.(\d+)\.(\d+)/) ?? String(spec).match(/(\d+)\.(\d+)/) ?? String(spec).match(/(\d+)/);
  if (!m) return null;
  return [Number(m[1]), Number(m[2] ?? 0), Number(m[3] ?? 0)];
}
const lessThan = (a, b) => a[0] !== b[0] ? a[0] < b[0] : a[1] !== b[1] ? a[1] < b[1] : a[2] < b[2];

/**
 * Lint one file.
 * @param {string} filename
 * @param {string} content
 * @param {{ requireDesignTokens?: boolean }} [options]
 * @returns {{ errors: Array<{file:string,line:number,rule:string,message:string}>, warnings: Array<{file:string,line:number,rule:string,message:string}> }}
 */
export function lintFile(filename, content, options = {}) {
  const errors = [], warnings = [];
  const text = String(content ?? "").replace(/^﻿/, "");
  const lines = text.split(/\r?\n/);
  const name = base(filename);
  const add = (list, line, rule, message) => list.push({ file: filename, line, rule, message });
  const lineOf = (re) => { const i = lines.findIndex((l) => re.test(l)); return i < 0 ? 1 : i + 1; };

  // 1. Next.js 16: middleware.ts is deprecated; proxy.ts must not export a runtime.
  if (/^middleware\.(ts|js|mjs|tsx)$/.test(name)) {
    add(errors, 1, "next16-middleware", "Next.js 16 renamed middleware.ts to proxy.ts: rename the file and export `function proxy(request)` (Node.js runtime).");
  }
  if (/^proxy\.(ts|js|mjs)$/.test(name)) {
    lines.forEach((l, i) => {
      if (/^\s*export\s+const\s+runtime\s*=/.test(l)) add(errors, i + 1, "next16-proxy-runtime", "proxy.ts runs on the Node.js runtime; exporting `runtime` throws in Next.js 16. Delete this line.");
      if (/export\s+(default\s+)?(async\s+)?function\s+middleware\b|export\s*\{[^}]*\bmiddleware\b/.test(l)) add(errors, i + 1, "next16-middleware", "Next.js 16 expects `export function proxy(request)`, not `middleware`.");
    });
  }

  if (isCode(filename)) {
    // 2. Uncapped devicePixelRatio in canvas / 3D code.
    if (CANVAS_MARKERS.test(text) || /devicePixelRatio/.test(text)) {
      lines.forEach((l, i) => {
        if (!/devicePixelRatio/.test(l) || commentOf(l)?.includes("devicePixelRatio")) return;
        const clamp = l.match(/Math\.min\(([^;]*)\)/);
        if (!clamp) {
          add(errors, i + 1, "dpr-uncapped", "Clamp the pixel ratio: `Math.min(window.devicePixelRatio, 1.5)`. Uncapped DPR renders 9-16x the pixels on 3x/4x screens.");
          return;
        }
        const nums = (clamp[1].match(/(?<![\w.])\d+(\.\d+)?(?![\w.])/g) ?? []).map(Number);
        if (nums.length && Math.min(...nums) > 1.5) add(errors, i + 1, "dpr-uncapped", `DPR cap ${Math.min(...nums)} is above 1.5.`);
      });
    }

    // 3. WebGPURenderer lifecycle.
    const gpuLine = lines.findIndex((l) => /new\s+(\w+\.)?WebGPURenderer\s*\(/.test(l));
    if (gpuLine >= 0) {
      if (!/\.init\s*\(/.test(text)) add(errors, gpuLine + 1, "webgpu-init", "Call `await renderer.init()` before the first render()/compute().");
      if (!/\.dispose\s*\(/.test(text)) add(errors, gpuLine + 1, "webgpu-dispose", "Dispose GPU resources on unmount: geometries, materials, instanced meshes and `renderer.dispose()`.");
    }

    // 4. Motion / 3D without a reduced-motion path.
    if (MOTION_MARKERS.test(text) && !REDUCED_MOTION.test(text)) {
      add(errors, lineOf(MOTION_MARKERS), "reduced-motion", "Motion or render loop with no `prefers-reduced-motion` handling: provide a static or instant path.");
    }

    // 6. Raw hex colours in component files.
    if (isComponent(filename)) {
      lines.forEach((l, i) => {
        if (!HEX.test(l)) return;
        const c = commentOf(l);
        if (c !== null && HEX.test(c) && !HEX.test(l.replace(c, ""))) return; // hex only inside a comment
        const target = options.requireDesignTokens ? errors : warnings;
        add(target, i + 1, "raw-hex", "Raw hex colour in a component: use DESIGN.md semantic tokens (CSS variables / oklch).");
      });
    }
  }

  // 7. Fixed full-screen canvas layer without a stacking context.
  if (isCss(filename)) {
    const blocks = [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
    let foregroundLifted = /position\s*:\s*relative[^}]*z-index|z-index[^}]*position\s*:\s*relative/.test(text);
    for (const b of blocks) {
      const selector = b[1].trim(), body = b[2];
      const fixed = /position\s*:\s*fixed/.test(body);
      const full = /inset\s*:\s*0|(top\s*:\s*0[\s\S]*left\s*:\s*0)|(width\s*:\s*100v?w[\s\S]*height\s*:\s*100v?h)/.test(body);
      if (fixed && full && /canvas|stage|webgl|webgpu|three|spatial|scene|backdrop|bg/i.test(selector) && !/z-index/.test(body)) {
        add(errors, text.slice(0, b.index).split(/\r?\n/).length, "canvas-stacking", `\`${selector}\` is a fixed full-screen layer with no z-index: set z-index: 0 and give foreground content position: relative; z-index: 1.`);
      }
    }
    if (!foregroundLifted && /position\s*:\s*fixed[\s\S]*inset\s*:\s*0/.test(text) && /canvas|webgl|webgpu|spatial|scene/i.test(text)) {
      add(warnings, lineOf(/position\s*:\s*fixed/), "canvas-stacking", "Fixed canvas layer found but no foreground rule with position: relative + z-index; unpositioned content will paint under it.");
    }
    if (/@keyframes|animation\s*:|transition\s*:/.test(text) && !REDUCED_MOTION.test(text)) {
      add(warnings, lineOf(/@keyframes|animation\s*:|transition\s*:/), "reduced-motion", "Animations without a `@media (prefers-reduced-motion: reduce)` override.");
    }
  }
  if (isComponent(filename)) {
    lines.forEach((l, i) => {
      if (/className=["'`{][^"'`}]*\bfixed\b[^"'`}]*\binset-0\b/.test(l) && /canvas|Canvas|webgl|three|scene|spatial/i.test(text) && !/\bz-\[?-?\d|zIndex/.test(l)) {
        add(errors, i + 1, "canvas-stacking", "Fixed full-screen canvas layer with no z-index class: add `-z-10`/`z-0` and lift the content with `relative z-10`.");
      }
    });
  }

  // 5. zod below 4.6.6 in package.json.
  if (name === "package.json") {
    let pkg = null;
    try { pkg = JSON.parse(text); } catch { add(errors, 1, "package-json", "package.json is not valid JSON."); }
    const spec = pkg && (pkg.dependencies?.zod ?? pkg.devDependencies?.zod ?? pkg.peerDependencies?.zod);
    if (spec) {
      const v = semver(spec), line = lineOf(/"zod"\s*:/);
      if (v && v[0] === 4 && lessThan(v, [4, 6, 6])) add(errors, line, "zod-version", `zod ${spec} is below 4.6.6 (high-severity memory-exhaustion advisory). Use "zod": "^4.6.6".`);
      else if (v && v[0] < 4) add(warnings, line, "zod-version", `zod ${spec} is v3; move to ^4.6.6.`);
    }
  }

  // 8. TODO / placeholder stubs in deliverable code.
  if (isCode(filename) || isCss(filename)) {
    lines.forEach((l, i) => {
      const c = commentOf(l);
      if (c !== null && PLACEHOLDER.test(c)) add(errors, i + 1, "placeholder", `Placeholder comment in deliverable code: "${c.trim().slice(0, 80)}". Ship the real implementation.`);
    });
  }

  return { errors, warnings };
}

/**
 * Lint many files.
 * @param {Array<{filename:string, content:string}>} files
 * @param {{ requireDesignTokens?: boolean }} [options]
 */
export function lintFiles(files, options = {}) {
  const errors = [], warnings = [];
  for (const f of files) {
    const r = lintFile(f.filename, f.content, options);
    errors.push(...r.errors);
    warnings.push(...r.warnings);
  }
  return { errors, warnings, summary: `${errors.length} error(s), ${warnings.length} warning(s) in ${files.length} file(s)` };
}

/** Human-readable report: `ERRORS` then `WARNINGS`, each line `file:line [rule] message`. */
export function formatReport(result) {
  const fmt = (x) => `${x.file}:${x.line} [${x.rule}] ${x.message}`;
  const out = [];
  if (result.errors.length) out.push("ERRORS", ...result.errors.map(fmt));
  if (result.warnings.length) out.push("WARNINGS", ...result.warnings.map(fmt));
  out.push(result.summary ?? `${result.errors.length} error(s), ${result.warnings.length} warning(s)`);
  return out.join("\n");
}

export const RULES = ["next16-middleware", "next16-proxy-runtime", "dpr-uncapped", "webgpu-init", "webgpu-dispose", "reduced-motion", "zod-version", "raw-hex", "canvas-stacking", "placeholder"];
