import { defineConfig } from "vite";
import solid from "vite-plugin-solid";
import tailwindcss from "@tailwindcss/vite";
import monaco from "vite-plugin-monaco-editor-esm";
import { fileURLToPath } from "node:url";

const local = (path: string) => fileURLToPath(new URL(path, import.meta.url));
export default defineConfig({
  root: local("./"),
  plugins: [tailwindcss(), solid(), monaco({
    languageWorkers: ["typescript", "css", "html", "json", "editorWorkerService"],
  })],
  resolve: {
    alias: [
      { find: "@neweb/runtime", replacement: local("../../../engine/packages/core/neweb.ts") },
      { find: "@neweb/api", replacement: local("../../../engine/packages/api/index.ts") },
      { find: "@neweb/def", replacement: local("../../../engine/packages/def/index.ts") },
      { find: "@neweb", replacement: local("../../../engine/packages/core/index.ts") },
      { find: "@", replacement: local("./src") },
      { find: "~", replacement: local("./src") },
    ],
    dedupe: ["solid-js"],
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    fs: { allow: [local("./"), local("../../../engine/")] },
  },
});
