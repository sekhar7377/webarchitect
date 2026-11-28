# Scenario 02: Industrial 3D product showcase

**Brief (paste verbatim):**
> We make CNC machines. Build a product page where buyers can rotate the machine in 3D, open the enclosure, and see the spindle specs. It must work on a mid-range Android phone on 4G. Use the squad.

## Must see
- @Kinetic plan with WebGPU → WebGL 2 → poster/video fallback chain, feature-detected
- Budgets written as numbers: DPR cap (1.0–1.5), triangle/texture budgets, LCP target, decode workers shut down when idle
- Compressed assets (Draco/Meshopt geometry, KTX2 textures) with sizes stated
- Specs in semantic HTML + JSON-LD `Product` (not only inside the canvas)
- Visual self-critique at 1440 and 390, screenshots referenced
- @Vanguard checks GPU disposal on unmount and the reduced-motion path

## Auto-fail
- 3D canvas is the only place the specs exist
- No fallback when WebGPU is missing
- Unverified "new" rendering technique presented as production-ready without a `[T3]` label
