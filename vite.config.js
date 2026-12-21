import { defineConfig } from "vite";
import { readdirSync } from "node:fs";

export default defineConfig({
  base: "./",
  build: {
    sourcemap: false,
    rollupOptions: {
      input: readdirSync(".").filter((f) => f.endsWith(".html")),
    },
  },
});
