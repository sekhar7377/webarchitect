// 3-tier device scaling (Shopify Editions-style):
//   high = WebGPU adapter on a capable device -> WebGPU + full TSL scene
//   mid  = WebGL 2 only, or a constrained device -> WebGL 2 backend, reduced geometry
//   low  = no WebGL 2, prefers-reduced-motion, or Save-Data -> static SVG, no render loop
// `?tier=high|mid|low` forces a tier so reviewers can prove every path.
export type Tier = "high" | "mid" | "low";
export type TierInfo = { tier: Tier; reason: string };

type GpuNavigator = Navigator & {
  gpu?: { requestAdapter: () => Promise<unknown | null> };
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

export async function detectTier(): Promise<TierInfo> {
  const forced = new URLSearchParams(location.search).get("tier");
  if (forced === "high" || forced === "mid" || forced === "low") return { tier: forced, reason: "forced by ?tier" };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return { tier: "low", reason: "reduced motion" };
  const nav = navigator as GpuNavigator;
  if (nav.connection?.saveData) return { tier: "low", reason: "save-data" };

  const constrained = (nav.deviceMemory !== undefined && nav.deviceMemory < 4) || matchMedia("(pointer: coarse)").matches;
  if (nav.gpu) {
    try {
      const adapter = await nav.gpu.requestAdapter();
      if (adapter) return constrained ? { tier: "mid", reason: "WebGPU, constrained device" } : { tier: "high", reason: "WebGPU adapter" };
    } catch { /* fall through to WebGL 2 */ }
  }
  const probe = document.createElement("canvas").getContext("webgl2");
  if (probe) {
    probe.getExtension("WEBGL_lose_context")?.loseContext();
    return { tier: "mid", reason: "WebGL 2 only" };
  }
  return { tier: "low", reason: "no WebGL 2" };
}

export const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
