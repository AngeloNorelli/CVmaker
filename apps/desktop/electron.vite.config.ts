import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "electron-vite";

const desktopDir = fileURLToPath(new URL(".", import.meta.url));
const webDir = resolve(desktopDir, "../web");

export default defineConfig({
  main: {
    build: {
      rollupOptions: {
        input: {
          index: resolve(desktopDir, "src/main.ts"),
        },
      },
    },
  },

  preload: {
    build: {
      rollupOptions: {
        input: {
          index: resolve(desktopDir, "src/preload.ts"),
        },
        output: {
          format: "cjs",
          entryFileNames: "index.cjs",
        },
      },
    },
  },

  renderer: {
    root: webDir,
    plugins: [react()],
    build: {
      rollupOptions: {
        input: {
          index: resolve(webDir, "index.html"),
        },
      },
    },
  },
});