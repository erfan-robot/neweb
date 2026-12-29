// Positive control: the report must describe this exact commit and resolve
// known imports. Other diagnostics remain advisory.
const head = await new Deno.Command("git", {
  args: ["rev-parse", "HEAD"],
  stdout: "piped",
  stderr: "piped",
}).output();
const revision = new TextDecoder().decode(head.stdout).trim();
if (!head.success || !/^[0-9a-f]{40}$/.test(revision)) {
  throw Error("Cannot determine Git revision");
}
const report = JSON.parse(
  await Deno.readTextFile("dist/architecture/architecture.json"),
);
if (
  report.revision !== revision ||
  report.graph?.moduleResolution?.ignoredExternalMap !== false ||
  !Array.isArray(report.graph?.edges) ||
  !Array.isArray(report.graph?.missingScopedReferences)
) throw Error("Report is stale or module resolution is incomplete");
const edges: { from: string; to: string }[] = report.graph.edges;
const core = "packages/engine/packages/core";
const expected = [
  [`${core}/neweb.ts`, "packages/engine/packages/def/index.ts"],
  ["playground/hello.component.ts", "packages/engine/packages/api/index.ts"],
  ["packages/editor/editor.ts", `${core}/neweb.ts`],
];
const missing = expected.filter(([from, to]) =>
  !edges.some((e) => e.from === from && e.to === to)
);
for (const [from, to] of missing) {
  console.error(`missing edge: ${from} -> ${to}`);
}
console.log(
  `${edges.length} edges, ${report.graph.missingScopedReferences.length} unresolved scoped references, revision ${revision}`,
);
if (missing.length) Deno.exit(1);
