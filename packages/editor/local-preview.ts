import { Neweb } from "@neweb/runtime";

const engine = new Neweb();
const run = engine.startFromUrl(new URL("./scenes/local-preview.scene.json", import.meta.url));
if (!await engine.loaded) {
  console.error((await run).errors);
  Deno.exit(1);
}
console.log("Neweb preview backend ready on loopback ports 8000 and 8001.");
Deno.addSignalListener("SIGINT", () => void engine.shutDown());
const result = await run;
if (result.errors?.length) {
  console.error(result.errors);
  Deno.exit(1);
}
