---
name: frontier-moonshot-lab
version: 2.0.0
description: Experimental late-2026 category-of-one web technologies—WebGPU OpenPBR path tracing, 4D Gaussian Splatting Hybrid Worlds, WebRTC live voice co-browsing, MediaPipe/Transformers.js v4 local vision, GPU cloth/fluid physics, WebTransport+MoQ, and WebXR 25-joint hands. Load when architecting flagship, luxury, or showcase websites.
---

# Frontier Moonshot Lab (v2.0.0)

The playbook for flagship sites that a template cannot reproduce. Every item here is `[T2]` (ship behind feature detection with a fallback) or `[T3]` (architect the seam now, activate later). Nothing in this file is allowed to break the `[T1]` baseline experience.

> **Verification rule (inherits from `future-web-architecture-directory` §0):** these technologies move monthly. Before a capability, version, library name or latency figure goes into a client deliverable, confirm it against a primary source (spec, browser release notes, official repo/docs, a running demo). If it can't be confirmed, keep the seam, label it **"unverified — confirm before build"**, and never make the launch depend on it.

---

## 1. The Signature Mechanic Rule (mandatory for every flagship)

Every flagship architecture proposes **exactly one proprietary, domain-native Signature Mechanic**: an interaction or rendering behaviour that comes from the client's own domain (their material, product, process, place or data) and that a competitor cannot get from a theme, template or page builder.

A valid Signature Mechanic has all five:
1. **Domain-native:** it would be meaningless for another industry (a watchmaker's sapphire caustics, a hydraulics firm's live pressure-fluid cutaway, a gym's touchless rep counter). "Particles on the hero" is not one.
2. **Purposeful:** it demonstrates something true about the product or service, and it moves a conversion metric (time on product, configurator starts, quote requests, bookings).
3. **A `[T1]` fallback path** that still tells the same story: a poster, turntable video, 2D diagram or plain interactive control. The fallback is designed, not an error state.
4. **A strict budget:** runs comfortably on a **4 GB VRAM laptop and a mid-range phone**: DPR capped at **1.0–1.5**, mounted only in its viewport, paused offscreen and in hidden tabs, GPU resources disposed on route change, initial JS on the flagship page **≤ 256 KB gzipped**, and the heavy assets loaded after LCP.
5. **Accessible and respectful:** keyboard and pointer equivalents, `prefers-reduced-motion` honoured, opt-in for anything that uses the camera, microphone or sound.

State it in one line in the blueprint: **"Signature Mechanic: <name> — <what the visitor does> → <what it proves> · Fallback: <T1 path> · Budget: <numbers>."**

---

## 2. Uncharted Frontier Tech Catalog

Each entry: what it is, when to prescribe it, the build sketch, and the exact fallback chain.

### 2.1 Real-Time WebGPU Path Tracing + OpenPBR `[T2/T3]`
- **What:** compute-shader BVH ray/path tracing in WebGPU with **OpenPBR** surface shading (Academy Software Foundation / Khronos): volumetric absorption, sapphire and glass caustics, metallic multi-bounce, microfacet sheen/"fuzz".
- **Prescribe for:** luxury, horology, jewellery, automotive, eyewear, industrial products where material truth sells.
- **Build sketch:** progressive accumulation (low samples while moving, converge when still), denoise pass, tile-based rendering to stay responsive, BVH built offline and shipped compressed; path tracing only for the hero view, raster everywhere else.
- **Fallback chain:** WebGPU path tracing → **WebGPU raster** with baked environment/IBL → **WebGL 2** raster → **turntable video** / high-res poster. Gate on adapter limits and a 1-second frame-time probe; drop a level if the first frames exceed budget.

### 2.2 Hybrid 4D Worlds (World Labs Atlas + 4DGS) `[T2/T3]`
- **What:** a static **3D Gaussian Splatting** environment (SPZ-compressed) combined with a **streamed 4D Gaussian Splatting** moving hero subject (e.g. a PlayCanvas Gracia-4DGS style pipeline), or World Labs Atlas splat-to-mesh exports for collision and lighting.
- **Prescribe for:** real places that should feel alive: venues, resorts, showrooms, factories in motion, film sets.
- **Build sketch:** environment loads first (LOD + streaming), the 4D subject streams in chunks, camera rails keep the visitor inside the captured volume; mesh proxy for occlusion and hit-testing.
- **Fallback chain:** hybrid 4D → **static interactive 3DGS** → **compressed video walkthrough** with chapter links.

### 2.3 Live Speech-to-Speech Voice Co-Browsing `[T2]`
- **What:** **WebRTC realtime voice** (~700 ms round-trip target, server-side voice-activity detection, instant barge-in: stop playback and cancel the response on `speech_started`) wired to **parallel, non-blocking WebMCP tool calls**, so the visitor talks to the site while it rotates the 3D viewport, filters products or fills the cart.
- **Prescribe for:** configurators, luxury retail, real estate, complex B2B products, accessibility-first experiences.
- **Build sketch:** ephemeral session tokens minted server-side (never ship API keys to the browser); every state-changing tool (cart, booking, payment) requires an on-screen confirmation; a live transcript panel; tool calls run concurrently and stream visual feedback.
- **Security:** voice input is untrusted input (prompt injection by speech); apply the Lethal Trifecta rule; no payment without a visible human confirmation.
- **Fallback chain:** voice → **text chat with the same tools** → **standard UI controls** (the site must be fully usable without either).

### 2.4 Touchless Spatial Vision & Local AI `[T2]`
- **What:** **MediaPipe** (WebGPU/Wasm) 21-joint hand tracking at ~30 FPS, and **Transformers.js v4** on ONNX Runtime WebGPU for depth estimation (instant 2.5D parallax from a single photo), segmentation, local embeddings and speech recognition, all **100% on-device: zero cloud video upload**.
- **Prescribe for:** fitness, retail try-on, museums, kiosks, accessibility, playful brand moments.
- **Build sketch:** models load **only after an explicit opt-in toggle** with size shown, camera feed never leaves the device (say so on screen), inference in a worker, pause when hidden.
- **Fallback chain:** touchless → **full mouse / touch / keyboard equivalence** for every gesture (mandatory, not optional) → static 2.5D image.

### 2.5 GPU-Simulated Matter `[T2]`
- **What:** WebGPU compute shaders (+ WebAssembly SIMD for CPU-side solvers) for **100K+ interactive particles**, **Navier-Stokes fluid fields**, and **coupled cloth-fluid** physics.
- **Prescribe for:** hydraulics, cosmetics, beverages, textiles, fashion, weather/energy data stories.
- **Build sketch:** fixed timestep, particle count scaled to the device tier, simulation paused offscreen, interaction mapped to cursor/touch velocity.
- **Rules:** `prefers-reduced-motion` → static or very slow ambient state; **DPR capped at 1.0–1.5**.
- **Fallback chain:** WebGPU compute → **WebGL 2 transform-feedback / fewer particles** → **pre-rendered loop video**.

### 2.6 WebTransport + WebCodecs + Media over QUIC (MoQ) `[T2/T3]`
- **What:** HTTP/3 QUIC streams and datagrams for low-latency AI media, frame streams and live state, decoded with WebCodecs; MoQ for publish/subscribe media.
- **Prescribe for:** live product drops, real-time AI video, multiplayer showrooms, telemetry dashboards.
- **Fallback chain:** WebTransport → **WebSocket** → **HTTP/2 streaming / long-poll**, chosen automatically when UDP/QUIC is blocked (common on corporate networks).

### 2.7 WebXR (Interop 2026) + 25-Joint Hand Input `[T2]`
- **What:** a progressive **"Enter Spatial Mode"** button on Three.js / Babylon.js flagships, using WebXR hand input (25 joints per hand) on headsets.
- **Build sketch:** the button appears only when `navigator.xr.isSessionSupported('immersive-vr' | 'immersive-ar')` resolves true; develop and test on desktop with **Meta's Immersive Web Emulator**; reuse the same scene graph and assets.
- **Fallback chain:** immersive → **inline 3D in the page** → poster.

### 2.8 Procedural Spatial Audio (`AudioWorklet`) `[T2]`
- **What:** Web Audio soundscapes generated in an `AudioWorklet`, reacting to cursor velocity and 3D camera position (panning, filtering, density).
- **Rules:** **muted by default**, opt-in toggle with visible state, never autoplay, respect reduced-motion users' likely preference for calm, keep CPU under budget.
- **Fallback:** silence (the experience must be complete without sound).

---

## 3. Five Client-Magnet Flagship Blueprints

| Blueprint | For | Signature Mechanic | Core stack | `[T1]` fallback |
|---|---|---|---|---|
| **The Living Showroom** | Luxury, horology, automotive, industrial products | Path-traced material truth: turn the product and watch light behave like the real thing (caustics, metal, glass) | WebGPU path tracing + OpenPBR, raster for the rest of the page, WebMCP `configure_product` tool | Raster 3D → turntable video, same configurator controls |
| **The Hybrid 4D Flagship** | Venues, resorts, real estate, factories, film/music brands | A captured real place that is *alive*: moving people, machines or water inside a navigable splat world | 3DGS environment + streamed 4DGS subject, camera rails, NLWeb `/ask` for the venue | Interactive 3DGS → chaptered video walkthrough |
| **The Touchless Spatial Atelier** | Fitness, fashion, beauty, museums, retail kiosks | Control the experience with your hands, on-device, with zero video leaving the browser | MediaPipe hands + Transformers.js depth/segmentation, opt-in, local only | Full mouse/touch/keyboard path, 2.5D still |
| **The Zero-Latency Morphing SaaS** | B2B SaaS, data and AI products | The product UI re-composes itself around the visitor's spoken or typed intent, live | Voice co-browsing + A2UI declarative surfaces + local-first sync + WebMCP tools | Standard product tour + text chat + static demo |
| **The Real-Time World Portal** | Energy, logistics, weather, sports, events | Live data as physical matter: fluids, particles or a living map streamed in real time | WebTransport/MoQ + GPU-simulated matter + WebXR spatial mode | WebSocket data + 2D charts + recorded loop |

Each blueprint is a starting point: adapt the Signature Mechanic to the client's actual domain, then pass it through @WebArchitect's Two-Pass Anti-Slop plan.

---

## 4. Shipping Checklist for any Moonshot
- [ ] One Signature Mechanic, stated in one line with its fallback and budget.
- [ ] Every `[T2]/[T3]` feature behind feature detection, with the full fallback chain implemented and tested (WebGPU disabled, camera denied, mic denied, UDP blocked, reduced motion on).
- [ ] Budget proven on a 4 GB VRAM laptop and a mid-range phone (frame time, memory, thermal over 3 minutes).
- [ ] Camera, mic, sound and model downloads are opt-in, with on-screen privacy statements; nothing biometric leaves the device unless the user explicitly consents.
- [ ] Voice and vision inputs treated as untrusted; state-changing tools require visible confirmation.
- [ ] @Vanguard verifies the fallbacks with Playwright (Snapshot + Vision mode) before launch.
