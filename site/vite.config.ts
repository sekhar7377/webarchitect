import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Served from https://sekhar7377.github.io/webarchitect/ so every asset URL is prefixed with the repo path.
export default defineConfig({
  base: "/webarchitect/",
  plugins: [react(), tailwindcss()],
  build: {
    target: "es2022",
    // three/webgpu is large; it lives in its own lazily loaded chunk so the HTML shell paints first.
    chunkSizeWarningLimit: 1500,
  },
});
