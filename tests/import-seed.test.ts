const check = (v: unknown, detail: string) => {
  if (!v) throw new Error(detail);
};
const json = async (path: string) => JSON.parse(await Deno.readTextFile(path));

Deno.test("original playground scene resolves its local component and two entities", async () => {
  const d = await json("playground/playground.scene.json");
  check(d.type === "parent" && d.entities.length === 2, "expected original two-entity playground");
  check(d.paths.some((p: { href: string }) => p.href === "hello.component.ts"), "missing component path");
  check((await Deno.stat("playground/hello.component.ts")).isFile, "missing example source");
  check(d.entities[1].inputs[0].data === "Example User", "sample must use nonpersonal input");
});
Deno.test("runtime, component API and editor aliases resolve to local original files", async () => {
  const map = await json("import.map.json");
  for (const key of ["@neweb/runtime", "@neweb/api", "@neweb/def", "@neweb/editor", "@neweb/libraries"]) {
    check(typeof map.imports[key] === "string" && map.imports[key].startsWith("./"), key);
    check((await Deno.stat(map.imports[key])).isFile, key + " target missing");
  }
});
Deno.test("architecture presentation uses explicit scoped paths and isolated maintenance config", async () => {
  const config = await json("architecture.config.json");
  check(config.schemaVersion === 1 && config.roots.length >= 8, "missing architecture scope");
  for (const r of config.roots) {
    check((await Deno.stat(r.path)).isDirectory === (r.mode !== "file"), "bad scope " + r.path);
  }
  const maintenance = await json("tools/maintenance.json");
  check(maintenance.nodeModulesDir === "none" && !maintenance.workspace, "maintenance must not install legacy workspace");
});
Deno.test("core API type re-exports resolve to the declaration barrel", async () => {
  const core = "packages/engine/packages/core/";
  const declaration = "./../api/api.d.ts";
  for (const name of ["index.ts", "index.d.ts"]) {
    const source = await Deno.readTextFile(core + name);
    const apiExports = [...source.matchAll(/^export type \* from "([^"]+\/api\/[^"]+)";$/gm)];
    check(apiExports.length === 1 && apiExports[0][1] === declaration, name + " must re-export the API declaration barrel");
    check((await Deno.stat(core + declaration)).isFile, name + " API declaration target missing");
  }
});
