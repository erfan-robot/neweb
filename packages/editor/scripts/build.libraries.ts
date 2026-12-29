import { build } from "npm:vite";
import { createLibraryConfig } from "@neweb/editor";

build(createLibraryConfig("deno", "zod.library.ts"));