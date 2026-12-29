// deno.json (read by the graph generator) and import.map.json (used by the
// --no-config tasks) must not drift apart.
Deno.test("inline import map equals import.map.json", async () => {
  const config = JSON.parse(await Deno.readTextFile("deno.json"));
  const map = JSON.parse(await Deno.readTextFile("import.map.json"));
  for (const key of ["imports", "scopes"]) {
    if (JSON.stringify(config[key]) !== JSON.stringify(map[key])) {
      throw new Error(`deno.json and import.map.json differ in "${key}"`);
    }
  }
});
