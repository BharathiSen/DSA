import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// base "./" so the built site works from any folder or GitHub Pages sub-path
export default defineConfig({
  base: "./",
  plugins: [react()],
});
