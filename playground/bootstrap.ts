import { Neweb } from "@neweb/runtime";

const engine = new Neweb();
const run = engine.startFromUrl(new URL("./playground.scene.json", import.meta.url));
if (!await engine.loaded) {
  console.error((await run).errors);
  Deno.exit(1);
}
console.log("Playground scene started");
await engine.shutDown();
const result = await run;
if (result.errors?.length) {
  console.error(result.errors);
  Deno.exit(1);
}
console.log("Playground scene stopped");
