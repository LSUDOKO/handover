import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  build: { assetsInlineLimit: 0 },
  // `bun run dev:api` serves the Worker here.
  server: { proxy: { "/api": "http://localhost:8787" } },
});
