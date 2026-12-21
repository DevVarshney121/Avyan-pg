import { defineConfig } from "vite";
import { readdirSync } from "node:fs";
export default defineConfig({
  base: "./",
  build: {
    rollupOptions: {
      input: readdirSync(".").filter((f) => f.endsWith(".html")),
    },
  },
});
