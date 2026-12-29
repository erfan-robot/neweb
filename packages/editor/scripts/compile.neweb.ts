import { build } from "npm:vite";
import { createAlias, newebPath } from "@neweb/editor";
import path from "npm:path";
import deno from "npm:@deno/vite-plugin";

const alias = createAlias("deno");

build({
  plugins: [deno()],
  build: {
    minify: true,
    emptyOutDir: false,
    outDir: path.resolve(newebPath.web.public),
    sourcemap: true,
    lib: {
      entry: path.resolve(newebPath.core, "./neweb.ts"),
      formats: ["es"],
      fileName: "neweb",
    },
    rollupOptions: {
      treeshake: true,
      output: {
        format: "es",
        compact: true,
        entryFileNames: "[name].ts.js",
        chunkFileNames: "[name].ts.js",
        assetFileNames: "[name].[ext]",
      },
    },
  },
  resolve: {
    alias
  }
});