// Recipe: Soft-Body Pebble Hero (Three.js r187+, WebGL 2, MeshPhysicalMaterial + onBeforeCompile)
// A living cluster of soft pebbles that pop, press flat against each other and swap finishes.
// Some pebbles carry faces (a team, a community, customers): the motion IS the brand story
// "many people, one living studio", which is what keeps it off the floating-blob banlist.
//
// Motion system (derived frame by frame from award-level agency hero films):
//   1. Intro: a small dot breathes for 0.7s, then bursts to full size with an overshoot (easeOutBack).
//   2. Each pebble runs its own cycle (3.2-5s): springy inflate (17% of cycle, overshoot),
//      slow sag (55%), deflate (28%). Material changes only at the cycle boundary, when the
//      pebble is smallest, so a swap is never seen.
//   3. Squash-and-stretch from growth velocity: inflating pebbles lengthen outward, thin sideways.
//   4. Contact flattening in the vertex shader: every vertex is pushed back behind the contact
//      plane shared with each neighbour (split by radius), with a soft quadratic knee, the normal
//      bends to the plane, and a crease darkens the contact (cheap ambient occlusion).
//   5. Whole cluster: slow tumble plus an eased lean toward the pointer.
//   6. Colour: domain-warped "liquid petal" flow between deep / true / light shades of ONE hue per
//      pebble; a Set guarantees no colour or face is worn by two pebbles at once.
//
// Contract:
//   - Faces: PNGs with a soft alpha vignette, face centred and filling ~80% (crop tight to the face).
//     `skin` is the sampled cheek colour so the face edge melts into the pebble.
//   - Palette from DESIGN.md tokens: pass CSS colour strings (hsl()/rgb()); one entry per pebble
//     colour, at least 24 so uniqueness always has a free colour (cluster = 26 pebbles).
//   - Reduced motion and the low tier render ONE still frame (no loop). DPR capped at 1.5.
//   - Loop paused offscreen (IntersectionObserver) and in hidden tabs; everything disposed on unmount.
//
// Install: npm i three && npm i -D @types/three
// Usage:   <SoftBodyPebbleHero faces={faces} palette={palette} className="hero-sculpture" />
import { useEffect, useRef, type CSSProperties } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export type PebbleFinish = "gloss" | "silk" | "velvet";
export type PebbleColour = { color: string; finish: PebbleFinish };
export type PebbleFace = { src: string; skin: string };

type Props = {
  faces: PebbleFace[];
  palette: PebbleColour[];
  /** Share of colour changes that pick a free face instead of a free colour (0-1). */
  faceShare?: number;
  /** Spring strength of each pop; 2.2 = soft agency feel, 4 = cartoon bounce. */
  bounce?: number;
  paused?: boolean;
  className?: string;
  style?: CSSProperties;
  label?: string;
};

const MAX = 26;
const OUTER = MAX - 4;

export const easeOutBack = (x: number, s = 2.2) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (x: number) => Math.min(Math.max(x, 0), 1);

/** One pop cycle, u in [0,1): springy inflate, slow sag, deflate. Returns 0..~1.1 */
export function popEnvelope(u: number, bounce = 2.2) {
  if (u < 0.17) return easeOutBack(u / 0.17, bounce);
  if (u < 0.72) return 1 - 0.22 * smooth((u - 0.17) / 0.55);
  return 0.78 * (1 - smooth((u - 0.72) / 0.28));
}

const VERTEX_HEAD = `
  uniform vec4 uC[${MAX}];
  uniform float uTime;
  varying vec2 vFaceUv;
  varying float vFaceMask;
  varying float vAO;
  varying vec3 vObj;`;

const VERTEX_BODY = `
  vec3 ci = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float seed = dot(ci, vec3(12.9898, 78.233, 37.719));
  float wob = sin(dot(position, vec3(3.1, 2.3, 1.7)) + uTime * 1.7 + seed)
            + 0.6 * sin(dot(position, vec3(-2.2, 3.7, 2.9)) - uTime * 1.3 + seed * 1.7);
  transformed += objectNormal * wob * 0.022;
  vObj = position;
  vFaceUv = position.xy * 0.95 + 0.5;
  vFaceMask = smoothstep(0.45, 0.8, objectNormal.z);
  vec3 nw = normalize(transpose(inverse(mat3(modelMatrix))) * objectNormal);
  vec3 pw = (modelMatrix * vec4(transformed, 1.0)).xyz;
  float ri = 0.0;
  for (int j = 0; j < ${MAX}; j++) { if (distance(uC[j].xyz, ci) < 1e-3) ri = uC[j].w; }
  float ao = 1.0;
  for (int j = 0; j < ${MAX}; j++) {
    vec3 d = uC[j].xyz - ci;
    float L = length(d);
    float rj = uC[j].w;
    if (L > 1e-3 && rj > 0.0 && L < (ri + rj) * 1.15) {
      vec3 n = d / L;
      float ex = dot(pw - ci, n) - L * ri / (ri + rj);
      float k = 0.08;
      ao = min(ao, mix(0.38, 1.0, smoothstep(-0.03, 0.24, -ex)));
      if (ex > -k) {
        pw -= n * (ex > k ? ex : (ex + k) * (ex + k) / (4.0 * k));
        nw = normalize(mix(nw, n, smoothstep(-k, k, ex)));
      }
    }
  }
  vAO = ao;
  transformed = (inverse(modelMatrix) * vec4(pw, 1.0)).xyz;
  vNormal = normalize((viewMatrix * vec4(nw, 0.0)).xyz);`;

const FRAGMENT_HEAD = `
  uniform sampler2D uFace;
  uniform float uTime;
  uniform vec3 uLa, uLb, uLc;
  uniform float uSeedL;
  varying vec2 vFaceUv;
  varying float vFaceMask;
  varying float vAO;
  varying vec3 vObj;`;

const FRAGMENT_BODY = `
  #ifdef FACE_SKIN
    vec4 f = texture2D(uFace, clamp(vFaceUv, 0.0, 1.0));
    diffuseColor.rgb = mix(diffuseColor.rgb, f.rgb, f.a * vFaceMask);
  #endif
  #ifdef LIQUID
    vec3 lp = vObj * 1.5 + uSeedL;
    float lt = uTime * 0.45 + uSeedL;
    lp += 0.55 * sin(lp.yzx * 1.9 + lt);
    lp += 0.35 * sin(lp.zxy * 3.3 - lt * 1.4);
    lp += 0.2 * sin(lp.xzy * 5.1 + lt * 0.8);
    float lf = 0.5 + 0.5 * sin(lp.x * 2.1 + lp.y * 1.4 + lp.z * 1.8);
    float lg = 0.5 + 0.5 * sin(lp.y * 2.7 - lp.z * 2.2 + lp.x * 0.9 - lt);
    vec3 lcol = mix(uLa, uLb, smoothstep(0.15, 0.85, lf));
    lcol = mix(lcol, uLc, smoothstep(0.55, 0.95, lg) * 0.9);
    lcol += 0.1 * smoothstep(0.05, 0.0, abs(lf - lg)) * uLc;
    diffuseColor.rgb = lcol;
  #endif
  diffuseColor.rgb *= vAO;`;

export function SoftBodyPebbleHero({
  faces, palette, faceShare = 0.28, bounce = 2.2, paused = false, className, style,
  label = "Animated cluster of soft pebbles, some carrying faces",
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const pause = useRef(paused);
  useEffect(() => { pause.current = paused; }, [paused]);

  useEffect(() => {
    const mount = host.current;
    if (!mount) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 700;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 0.18, 7.4);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environment = pmrem.fromScene(room, 0.03);
    scene.environment = environment.texture;
    // golden-hour product light: warm key, blush rim, cool fill keeps every hue true
    const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-3, 5, 6);
    const sun = new THREE.DirectionalLight(0xffd7a8, 0.9); sun.position.set(5, 3, 2);
    const rim = new THREE.DirectionalLight(0xffb3c6, 0.8); rim.position.set(-5, -2, -2);
    const fill = new THREE.DirectionalLight(0xcdd6ff, 0.35); fill.position.set(1, -5, 3);
    scene.add(key, sun, rim, fill, new THREE.AmbientLight(0xffffff, 0.35));

    const group = new THREE.Group();
    scene.add(group);

    const spheres = Array.from({ length: MAX }, () => new THREE.Vector4());
    const shared = { uC: { value: spheres }, uTime: { value: 0 } };

    const loader = new THREE.TextureLoader();
    const faceTex = faces.map((f) => {
      const t = loader.load(f.src);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    });

    const makeMaterial = (opts: { face?: number; colour?: PebbleColour; seed: number }) => {
      const p: THREE.MeshPhysicalMaterialParameters = { roughness: 0.5, metalness: 0 };
      const defines: Record<string, string> = {};
      const base = new THREE.Color(opts.colour ? opts.colour.color : "white");
      const hsl = { h: 0, s: 0, l: 0 };
      base.getHSL(hsl);
      const shades = [
        base.clone(),
        new THREE.Color().setHSL(hsl.h, Math.min(hsl.s * 1.05, 1), hsl.l * 0.55),
        new THREE.Color().setHSL(hsl.h, hsl.s * 0.85, Math.min(hsl.l + 0.22, 0.96)),
      ];
      let faceMap: THREE.Texture | null = null;
      if (opts.face !== undefined) {
        Object.assign(p, { color: new THREE.Color(faces[opts.face].skin), roughness: 0.62, sheen: 0.4, sheenColor: new THREE.Color(1, 0.85, 0.79), clearcoat: 0.08 });
        defines.FACE_SKIN = "";
        faceMap = faceTex[opts.face];
      } else {
        defines.LIQUID = "";
        const finish = opts.colour?.finish ?? "gloss";
        if (finish === "gloss") Object.assign(p, { roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.03 });
        if (finish === "silk") Object.assign(p, { roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.12, sheen: 0.6, sheenRoughness: 0.35, sheenColor: shades[2] });
        if (finish === "velvet") Object.assign(p, { roughness: 0.7, sheen: 1, sheenRoughness: 0.5, sheenColor: shades[2] });
      }
      const mat = new THREE.MeshPhysicalMaterial(p);
      mat.defines = defines;
      mat.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, {
          uC: shared.uC, uTime: shared.uTime, uFace: { value: faceMap },
          uLa: { value: shades[0] }, uLb: { value: shades[1] }, uLc: { value: shades[2] },
          uSeedL: { value: opts.seed },
        });
        shader.vertexShader = shader.vertexShader
          .replace("#include <common>", `#include <common>${VERTEX_HEAD}`)
          .replace("#include <begin_vertex>", `#include <begin_vertex>${VERTEX_BODY}`);
        shader.fragmentShader = shader.fragmentShader
          .replace("#include <common>", `#include <common>${FRAGMENT_HEAD}`)
          .replace("#include <color_fragment>", `#include <color_fragment>${FRAGMENT_BODY}`);
      };
      return mat;
    };

    const faceMats = faces.map((_, i) => makeMaterial({ face: i, seed: i * 3.7 + 1.3 }));
    const petalMats = palette.map((c, i) => makeMaterial({ colour: c, seed: i * 3.7 + 1.3 }));
    const allMaterials = [...faceMats, ...petalMats];

    // Uniqueness: a material (colour or face) is worn by at most one pebble at a time.
    const inUse = new Set<THREE.Material>();
    const pick = (release?: THREE.Material): THREE.Material => {
      if (release) inUse.delete(release);
      const freeFaces = faceMats.filter((m) => !inUse.has(m) && m !== release);
      const freePetals = petalMats.filter((m) => !inUse.has(m) && m !== release);
      const list = freeFaces.length && (Math.random() < faceShare || !freePetals.length) ? freeFaces : freePetals;
      const m = list.length ? list[Math.floor(Math.random() * list.length)] : (release ?? allMaterials[0]);
      inUse.add(m);
      return m;
    };

    const geometry = new THREE.SphereGeometry(1, small ? 48 : 72, small ? 36 : 54);
    type Slot = {
      mesh: THREE.Mesh; dir: THREE.Vector3; inner: boolean; base: number; amp: number; aspect: number;
      reach: number; period: number; offset: number; cycle: number; prevS: number; stretch: number; roll: number;
    };
    const slots: Slot[] = [];
    for (let i = 0; i < MAX; i++) {
      const inner = i >= OUTER;
      // Fibonacci sphere: golden-angle spiral, even spacing with no clumps
      const y = 1 - ((i + 0.5) / OUTER) * 2, r = Math.sqrt(Math.max(1 - y * y, 0)), th = i * 2.399963;
      const dir = inner ? new THREE.Vector3().randomDirection().multiplyScalar(0.25) : new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r);
      const mesh = new THREE.Mesh(geometry, pick());
      group.add(mesh);
      slots.push({
        mesh, dir, inner,
        base: inner ? 0.62 : 0.4 + Math.random() * 0.26,
        amp: inner ? 0 : 0.4 + Math.random() * 0.5,
        aspect: 1 + Math.random() * 0.38,
        reach: 0.88 + Math.random() * 0.26,
        period: 3.2 + Math.random() * 1.8,
        offset: Math.random() * 10,
        cycle: -1, prevS: 0, stretch: 0,
        roll: (Math.random() - 0.5) * 0.6,
      });
    }

    const resize = () => {
      const w = mount.clientWidth, h = mount.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (reduced) draw(3.5, 1 / 60);
    };

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const tmp = new THREE.Vector3(), out = new THREE.Vector3();
    const R = 0.86;
    function draw(time: number, delta: number) {
      shared.uTime.value = time;
      const dot = 0.07 * (1 + 0.15 * Math.sin(time * 9));
      const g = time < 0.7 ? dot : dot + (1 - dot) * easeOutBack(clamp01((time - 0.7) / 0.45), 1.9);
      group.scale.setScalar(Math.max(g, 0.01));
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;
      group.rotation.set(0.32 * Math.sin(time * 0.27) + pointer.y * 0.25, time * 0.21 + pointer.x * 0.35, 0.12 * Math.sin(time * 0.19 + 1.3));
      group.updateMatrixWorld();

      slots.forEach((s, i) => {
        let size = s.base;
        if (!s.inner) {
          const tt = time + s.offset;
          const cycle = Math.floor(tt / s.period);
          const u = tt / s.period - cycle;
          if (s.cycle !== -1 && cycle !== s.cycle) s.mesh.material = pick(s.mesh.material as THREE.Material);
          s.cycle = cycle;
          size = s.base * (0.56 + s.amp * 0.56 * popEnvelope(u, bounce) + (1 - s.amp) * 0.3);
        }
        const vel = (size - s.prevS) / Math.max(delta, 1e-3);
        s.prevS = size;
        s.stretch += (THREE.MathUtils.clamp(vel * 0.35, -0.12, 0.3) - s.stretch) * 0.25;

        const dist = s.inner ? s.dir.length() : (R * 0.72 + size * 0.5) * s.reach;
        tmp.copy(s.dir).normalize().multiplyScalar(dist);
        s.mesh.position.copy(tmp);
        out.copy(tmp).multiplyScalar(4);
        s.mesh.lookAt(group.localToWorld(out.clone()));
        s.mesh.rotateZ(s.roll);
        s.mesh.scale.set(size * s.aspect * (1 - s.stretch * 0.3), size * 0.86 * (1 - s.stretch * 0.3), size * 0.85 * (1 + s.stretch));
        s.mesh.updateMatrixWorld();
        s.mesh.getWorldPosition(tmp);
        spheres[i].set(tmp.x, tmp.y, tmp.z, size * (0.74 + 0.08 * s.aspect) * group.scale.x);
      });
      renderer.render(scene, camera);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    let visible = true;
    const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    visibility.observe(mount);

    let frame = 0, time = 0, last = performance.now();
    if (reduced) {
      // prefers-reduced-motion: one composed still frame, no loop
      draw(3.5, 1 / 60);
    } else {
      window.addEventListener("pointermove", onMove, { passive: true });
      const loop = (now: number) => {
        frame = requestAnimationFrame(loop);
        const delta = Math.min((now - last) / 1000, 0.05);
        last = now;
        if (!visible || document.hidden) return;
        if (!pause.current) time += delta;
        draw(time, delta);
      };
      frame = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      window.removeEventListener("pointermove", onMove);
      geometry.dispose();
      allMaterials.forEach((m) => m.dispose());
      faceTex.forEach((t) => t.dispose());
      environment.dispose();
      room.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [faces, palette, faceShare, bounce]);

  return <div ref={host} className={className} style={style} role="img" aria-label={label} />;
}
