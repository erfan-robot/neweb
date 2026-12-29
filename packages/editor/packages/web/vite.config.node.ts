import { defineConfig } from "npm:vite";
import { buildWebConfig } from "./vite.config.build.ts";
// https://vite.dev/config/
const defaultConfig = buildWebConfig();
export default defineConfig(defaultConfig);
