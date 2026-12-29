import {
  inject,
  input,
  Logger,
  onDestroy,
  onReady,
  Component,
} from "@neweb/api";
import { build } from "npm:vite";
import { debounce } from "jsr:@std/async";
import { copy } from "jsr:@std/fs";
import * as path from "jsr:@std/path";
import deno from "npm:@deno/vite-plugin";
import solidPlugin from "npm:vite-plugin-solid";
import tailwindcss from "npm:@tailwindcss/vite";

function webSceneWatcher(url: URL, logger: Logger) {
  try {
    let pathname = url.pathname;
    if (Deno.build.os === "windows") {
      pathname = pathname.slice(1);
    }
    const watcher = Deno.watchFs(pathname);
    return watcher;
  } catch (e) {
    logger.warn("starting scene watcher failed", e);
  }
}

function webComponentWatcher(url: URL, logger: Logger) {
  try {
    let pathname = url.pathname;
    if (Deno.build.os === "windows") {
      pathname = pathname.slice(1);
    }
    const watcher = Deno.watchFs(pathname);
    return watcher;
  } catch (e) {
    logger.warn("starting web-component watcher failed", e);
  }
}

async function listen(watcher: Deno.FsWatcher, logger: Logger) {
  try {
    logger.log("start web-component watcher");
    const fn = (file: string) => compileWebComponent(file, logger);
    const lazyCompiler = debounce(fn, 100);
    for await (const event of watcher) {
      if (event.kind === "create" || event.kind === "modify") {
        lazyCompiler(event.paths.at(0)!);
      }
    }
    logger.log("end web-component watcher");
  } catch (e) {
    logger.warn("starting web-component watcher failed", e);
  }
}

async function listenScene(
  watcher: Deno.FsWatcher,
  scenePath: URL,
  logger: Logger,
) {
  try {
    logger.log("start web-scene watcher");
    const fn = (filePath: string) => {
      const fileName = path.basename(filePath);
      const distUrl = new URL(`${fileName}`, scenePath);
      copy(filePath, distUrl, {
        overwrite: true,
      });
    };
    const lazyScene = debounce(fn, 100);
    for await (const event of watcher) {
      if (event.kind === "create" || event.kind === "modify") {
        lazyScene(event.paths.at(0)!);
      }
    }
    logger.log("end web-scene watcher");
  } catch (e) {
    logger.warn("starting web-scene watcher failed", e);
  }
}

async function compileWebComponent(file: string, logger: Logger) {
  try {
    const url = new URL("../../dist/web/components", import.meta.url);
    let pathname = url.pathname;
    if (Deno.build.os === "windows") {
      pathname = pathname.slice(1);
    }
    await build({
      esbuild: {
        target: "esnext",
        tsconfigRaw: {
          compilerOptions: {
            experimentalDecorators: true,
            useDefineForClassFields: true,
            target: "ESNext",
          },
        },
      },
      plugins: [
        deno(),
        solidPlugin({
          solid: {
            moduleName: "solid-js/web",
          },
        }),
        tailwindcss()
      ],
      build: {
        minify: false,
        emptyOutDir: false,
        outDir: pathname,
        sourcemap: true,
        lib: {
          entry: file,
          formats: ["es"],
        },
        rollupOptions: {
          treeshake: true,
          external: [
            /^https?:\/\//,
            "solid-js",
            "solid-js/web",
            "tailwind-variants",
            "@neweb/runtime/web",
          ],
          output: {
            format: "esm",
            compact: true,
            entryFileNames: "[name].ts.js",
            chunkFileNames: "[name].ts.js",
            assetFileNames: "[name].[ext]",
          },
        },
      },
    });
    logger.log(`✅ ${path.basename(file)} Gebundlet!`);
  } catch (error: unknown) {
    logger.warn(`❌ ${path.basename(file)} Fehler beim Bundlen:`, error);
  }
}

function WebCompiler() {
  const path = input<string>("neweb.deno.web-compiler.path", {
    data: "./../web",
  });
  const scenePath = input("neweb.deno.web-compiler.scene-path", {
    data: {
      source: "./../../scenes/web",
      dest: "./../../dist/web/scenes/",
    },
  });
  const logger = inject("logger");
  let watcher: Deno.FsWatcher | undefined;
  let sceneWatcher: Deno.FsWatcher | undefined;
  onReady(() => {
    const url = new URL(path.data, import.meta.url);
    watcher = webComponentWatcher(url, logger);
    if (watcher) {
      listen(watcher, logger);
    }
    const sceneUrl = new URL(scenePath.data.source, import.meta.url);
    sceneWatcher = webSceneWatcher(sceneUrl, logger);
    if (sceneWatcher) {
      listenScene(
        sceneWatcher,
        new URL(scenePath.data.dest, import.meta.url),
        logger,
      );
    }
  });

  onDestroy(() => {
    if (watcher) {
      watcher.close();
    }
    if (sceneWatcher) {
      sceneWatcher.close();
    }
  });
}

export default Component(WebCompiler, {
  name: "compiler",
  namespace: {
    name: "neweb.editor",
    package: "web"
  },
  runtime: "deno",
});
