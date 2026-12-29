import { Neweb } from "../packages/engine/packages/core/neweb.ts";

function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

Deno.test("archived playground starts and shuts down without external dependencies", async () => {
  const engine = new Neweb();
  check(!engine.running && !await engine.loaded, "engine starts inactive");
  const runner = engine.startFromUrl(new URL("../playground/playground.scene.json", import.meta.url));
  check(await engine.loaded, "scene should load");
  check(engine.running, "engine should be active");
  await engine.shutDown();
  const result = await runner;
  check(!result.errors?.length, "shutdown should succeed");
  check(!engine.running && !engine.engines.has(engine.engineId), "engine should release registry entry");
});

Deno.test("missing scene reports a failed load and releases the registry", async () => {
  const engine = new Neweb();
  const runner = engine.startFromUrl(new URL("../playground/does-not-exist.json", import.meta.url));
  check(!await engine.loaded, "missing scene must not report success");
  const result = await runner;
  check(result.errors?.length, "runner should report error");
  check(!engine.running && !engine.engines.has(engine.engineId), "failed engine should release registry entry");
});

Deno.test("shutdown requested while loading waits for initialization and only cleans up once", async () => {
  const engine = new Neweb();
  const runner = engine.startFromUrl(new URL("../playground/playground.scene.json", import.meta.url));
  await Promise.all([engine.shutDown(), engine.shutDown()]);
  const result = await runner;
  check(!result.errors?.length, "shutdown should succeed");
  check(!engine.running && !engine.engines.has(engine.engineId), "engine should release registry entry");
});
