import type { InlineConfig } from "npm:vite";
//import { viteStaticCopy } from "vite-plugin-static-copy";
import path from "npm:path";
import tailwindcss from "npm:@tailwindcss/vite";
import deno from "npm:@deno/vite-plugin";
import solid from "npm:vite-plugin-solid";
import monacoEditorEsmPlugin from "npm:vite-plugin-monaco-editor-esm";
import { createAlias, editorFilesWeb } from "@neweb/editor";

const alias = createAlias("web", true);
const __dirname = path.resolve(import.meta.dirname, "./");

export function buildWebConfigPlugins(): InlineConfig["plugins"] {
  return [
    deno(),
    tailwindcss(),
    solid(),
    monacoEditorEsmPlugin({
      languageWorkers: ["typescript", "css", "html", "json", "editorWorkerService"]
    }),
    /* viteStaticCopy({
      targets: [
        {
          src: path.resolve(__dirname, "./src/scenes"),
          dest: "", // Kopiert nach dist/scenes
  
        },
      ],
    }), */
  ]
}

export function buildOptimizeDeps(): InlineConfig["optimizeDeps"] {
  return {
    include: ["monaco-textmate", "onigasm", "monaco-editor-textmate"],
  }
}

export function buildWebConfig(): InlineConfig {
  return {
    root: path.resolve(__dirname),
    plugins: buildWebConfigPlugins(),
    optimizeDeps: buildOptimizeDeps(),
    build: {
      rollupOptions: {
        jsx: "preserve",
        input: editorFilesWeb,
        output: {
          preserveModules: true,
          preserveModulesRoot: "src",
          entryFileNames: "[name].js",
          format: "es",
        }
      },
      outDir: "dist",
    },
    resolve: {
      alias,
    },
  };
}