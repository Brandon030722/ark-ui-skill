import { cp } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  base: "./",
  esbuild: { jsx: "automatic" },
  build: {
    rollupOptions: {
      input: {
        index: resolve(root, "index.html"),
        terra: resolve(root, "demo/terra/index.html"),
      },
    },
  },
  plugins: [{
    name: "standalone-ark-studies",
    async writeBundle({ dir }) {
      const target = resolve(dir, "assets/showcases");
      await cp(resolve(root, "assets/showcases"), target, {
        recursive: true,
        filter: (file) => !file.endsWith("/screenshots"),
      });
    },
  }],
});
