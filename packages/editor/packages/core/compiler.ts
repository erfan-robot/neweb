import type { SceneDef } from "@neweb/def";
import { build } from "npm:vite";
import deno from "npm:@deno/vite-plugin";
import * as path from "jsr:@std/path";

export async function bundleTsFile(tsFilePath: URL) {
  const outFilePath = path.join(tsFilePath.pathname, tsFilePath.pathname.split("/").pop()!.replace(/\.ts$/, ".js"));

  const bundleCommand = new Deno.Command("deno", {
    args: ["bundle", tsFilePath.href, outFilePath],
    stdout: "piped",
    stderr: "piped",
  });
  const output = await bundleCommand.output();
  if (output.code === 0) {
    console.log(`Bundled: ${tsFilePath} -> ${outFilePath}`);
    console.log(new TextDecoder().decode(output.stdout));
  } else {
    console.warn(`Bundle failed for: ${tsFilePath}`);
    console.error(new TextDecoder().decode(output.stderr));
  }
}

export async function compileEngine() {
  const neweb = new URL("./../packages/core/neweb.ts", import.meta.url);
  try {
    await build({
      plugins: [deno(),
      {
        name: 'preserve-json-with-assertion',
        transform(code, id) {
          // Optional: Warnung/Info anzeigen oder bestimmte Zeilen ausnehmen
          return null; // bedeutet: Vite soll nichts tun
        }
      }
      ],
      build: {
        minify: true,
        emptyOutDir: false,
        target: "esnext",
        outDir: "./dist/",
        sourcemap: true,
        lib: {
          entry: path.fromFileUrl(neweb.href),
          formats: ["es"],
          fileName: "index",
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
    });
    console.log(`✅ ${"neweb"} Gebundlet!`);
  } catch (error: any) {
    console.error("❌ Fehler beim Bundlen:", error.message);
  }
}

async function compileComponents(filePath: string) {
  const filename = path.basename(filePath);
  const componentName = filename.replace(".ts", "");
  try {
    await build({
      plugins: [deno()],
      build: {
        minify: false,
        emptyOutDir: false,
        outDir: "./dist/components",
        sourcemap: true,
        lib: {
          entry: filePath,
          formats: ["es"], // Nur ES-Module
          fileName: componentName,
        },
        rollupOptions: {
          treeshake: true,
          plugins: [
            {
              name: "preserve-dynamic-imports",
              resolveDynamicImport(specifier, importer) {
                // Verhindert, dass Rollup versucht, den Pfad zu analysieren
                return false;
              },
            },
          ],
          output: {
            format: "es",
            compact: false,
            entryFileNames: "[name].ts.js",
            chunkFileNames: "[name].ts.js",
            assetFileNames: "[name].[ext]",
          },
        },
      },
    });
    console.log(`✅ ${filename} Gebundlet!`);
  } catch (error: any) {
    console.error("❌ Fehler beim Bundlen:", error.message);
  }
}

async function componentWatcher() {
  const watcher = Deno.watchFs(`${"components"}`);
  for await (const event of watcher) {
    if (event.kind === "create" || event.kind === "modify") {
      const pathToFile: string = event ? event.paths[0] : "";
      if (pathToFile.endsWith(".ts")) {
        compileComponents(pathToFile);
      }
    }
  }
}
/*
async function buildtWatcher() {
  const watcher = Deno.watchFs(`${"dist"}`);
  for await (const event of watcher) {
    if (event.kind === "create" || event.kind === "modify") {
      const filePath = event.paths.at(0)!;
      try {
        const stat = await Deno.stat(filePath);
        if (stat.isFile) {
          const fileName = path.basename(filePath);
          await Deno.copyFile(filePath, `${import.meta.dirname}/../public/${fileName}`);
        }
      } catch (e) {
        // Datei existiert nicht oder ist kein File – ignoriere
      }
    }
  }
} */

export async function compileScene(scene: SceneDef) {
  // Implement the scene compilation logic here
}

export async function runWatcher() {
  try {
    await Promise.all([componentWatcher()]);
  } catch (e) {
    console.log(e);
  }
}

//runWatcher();
