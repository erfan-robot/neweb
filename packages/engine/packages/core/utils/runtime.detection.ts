import type { Runtime, NewebGlobal } from "./../index.ts";

export function newebRuntimeDetection(runtimeKey?: string): Runtime {
    const runtime = globalThis as unknown as NewebGlobal;
    if (typeof runtime.Deno !== "undefined") {
      return "deno";
    }
    if (typeof runtime.Bun !== "undefined") {
      return "bun";
    }
    if (typeof runtime.process !== "undefined") {
      return "node";
    }
    if (
      typeof runtime.window !== "undefined" &&
      typeof (runtime.window as any)?.document !== "undefined"
    ) {
      return "web";
    }
    if (
      typeof runtime.window === "undefined" &&
      typeof (runtime as any).self !== "undefined"
    ) {
      return "worker";
    }
    if (runtimeKey !== undefined && typeof Reflect.get(globalThis, runtimeKey) !== "undefined") {
      return "maintained";
    }
    return "unknown";
  }