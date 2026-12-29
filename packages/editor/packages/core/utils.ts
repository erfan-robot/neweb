import type { Runtime } from "@neweb/def";
import type { InlineConfig } from "npm:vite";
import { glob } from "npm:glob";
import path from "npm:path";

const __dirname = import.meta.dirname;
const __projectRootUrl = path.resolve(__dirname, "./../../../../");
const __specsRootUrl = path.resolve(__projectRootUrl, "./specs");
const __editorRootUrl = path.resolve(__projectRootUrl, "./packages/editor/");
const __editorRootSchemaUrl = path.resolve(__editorRootUrl, "./packages/core/schemas/");
const __denoRootUrl = path.resolve(__editorRootUrl, "./packages/deno/");
const __denoLibraryRootUrl = path.resolve(__projectRootUrl, "./packages/libraries/");
const __webRootUrl = path.resolve(__editorRootUrl, "./packages/web/src/");
const __webLibraryRootUrl = path.resolve(__editorRootUrl, "./packages/web/src/libraries/");
const __engineRootUrl = path.resolve(__projectRootUrl, "./packages/engine/packages/");
const __engineRootCoreUrl = path.resolve(__engineRootUrl, "./core/");
const __engineRootDefUrl = path.resolve(__engineRootUrl, "./def/");
const __engineRootApiUrl = path.resolve(__engineRootUrl, "./api/");

const tsConfigRootUrl = path.resolve(__projectRootUrl, "./tsconfig.json");
const tsConfigNewebUrl = path.resolve(__projectRootUrl, "./tsconfig.neweb.json");
export type NewebAlias = InlineConfig["resolve"]["alias"];

interface NewebUrlPath {
  specs: string;
  core: string;
  def: string;
  api: string;
  tsConfigs: {
    root: string;
    neweb: string;
  };
  deno: {
    root: string;
    libraries: string;
  };
  web: {
    root: string;
    libraries: string;
    public: string;
    dist: string;
  };
};

export const newebPath: NewebUrlPath = {
  core: __engineRootCoreUrl,
  def: __engineRootDefUrl,
  api: __engineRootApiUrl,
  tsConfigs: {
    root: tsConfigRootUrl,
    neweb: tsConfigNewebUrl,
  },
  deno: {
    root: __denoRootUrl,
    libraries: __denoLibraryRootUrl,
  },
  web: {
    root: __webRootUrl,
    libraries: __webLibraryRootUrl,
    public: path.resolve(__webRootUrl, "./../public"),
    dist: path.resolve(__webRootUrl, "./../dist"),
  },
  specs: __specsRootUrl
};

export const editorFilesDeno = glob.sync(path.join(__denoRootUrl, '**/*.ts'));
export const editorFilesWeb = glob.sync(path.join(__webRootUrl, 'editor', '**/*.ts'));

const newebBuildAliasDeno: NewebAlias = {
  "@": __denoRootUrl,
  "~": __denoRootUrl,
  "@editor/ui/*": path.resolve(__denoRootUrl, "./components/editor/*"),
  "@editor/*": path.resolve(__denoRootUrl, "./editor/*"),
  "@app/libraries/deno": path.resolve(__denoLibraryRootUrl, "./*"),
  "@app/ui/*": path.resolve(__denoRootUrl, "./components/app/*"),
  "@app/*": path.resolve(__denoRootUrl, "./app/*"),
  //"@neweb/schemas": path.resolve(__editorRootSchemaUrl, "index.ts"),
  "@neweb/scripts": path.resolve(__projectRootUrl, `${__dirname}/*`),
  "@neweb/def": path.resolve(__engineRootDefUrl, "./*"),
  "@neweb/api": path.resolve(
    __engineRootApiUrl,
    "./*",
  ),
  "@neweb/runtime": path.resolve(
    __engineRootCoreUrl,
    "./*",
  ),
};

const newebBuildAliasWeb: NewebAlias = {
  "@": __webRootUrl,
  "~": __webRootUrl,
  "@app/ui/*": path.resolve(__webRootUrl, "./components/app/*"),
  "@app/libraries/web": path.resolve(__webLibraryRootUrl, "./*"),
  "@app/*": path.resolve(__webRootUrl, "./app/*"),
  "@editor/ui/*": path.resolve(__webRootUrl, "./components/editor/*"),
  "@editor/*": path.resolve(__webRootUrl, "./editor/*"),
  //"@neweb/schemas": path.resolve(__editorRootSchemaUrl, "index.ts"),
  "@neweb/api": path.resolve(
    __engineRootApiUrl,
    "./index.ts",
  ),
  "@neweb/runtime": path.resolve(
    __engineRootCoreUrl,
    "./index.ts",
  ),
};

export function createLibraryConfig(runtime: Runtime, fileName: string): InlineConfig {
  return {
    root: path.resolve(__dirname),
    build: {
      outDir: "dist",
      rollupOptions: {
        input: [fileName], // Alle TS-Dateien als Entry
        plugins: [],
        external: [],
        output: {
          preserveModules: true,
          preserveModulesRoot: "src",
          entryFileNames: "[name].js",
          format: "es",
        },
      },
    },
    resolve: {
      alias: createAlias(runtime, true)
    },
  }
}

function logCreation(runtime: Runtime, alias: NewebAlias) {
  console.log(`Creating alias for ${runtime}:`, {
    base: __projectRootUrl,
    bases: {
      editor: __editorRootUrl,
      deno: __denoRootUrl,
      web: __webRootUrl,
      engine: __engineRootUrl,
    },
    editorFilesDeno: Object.values(editorFilesDeno),
    editorFilesWeb: Object.values(editorFilesWeb),
    alias
  });
}

export function createAlias(runtime: Runtime, log?: boolean): NewebAlias {
  let alias: NewebAlias;
  switch (runtime) {
    case "deno":
      alias = structuredClone(newebBuildAliasDeno);
      break;
    case "web":
    default:
      alias = structuredClone(newebBuildAliasWeb);
      break;
  }
  if (log) {
    logCreation(runtime, alias);
  }
  return alias;
}