// Positive control: known local imports must appear as edges in the report.
const report = JSON.parse(await Deno.readTextFile("dist/architecture/architecture.json"));
const edges: { from: string; to: string }[] = report.graph.edges;
const core = "packages/engine/packages/core";
const expected = [
  [`${core}/neweb.ts`, "packages/engine/packages/def/index.ts"],
  ["playground/hello.component.ts", "packages/engine/packages/api/index.ts"],
  ["packages/editor/editor.ts", `${core}/neweb.ts`],
];
const missing = expected.filter(([from, to]) => !edges.some((e) => e.from === from && e.to === to));
for (const [from, to] of missing) console.error(`missing edge: ${from} -> ${to}`);
console.log(`${edges.length} edges, ${report.graph.missingScopedReferences.length} unresolved scoped references`);
if (missing.length) Deno.exit(1);
