# Neweb recovery seed

Date: 2026-12-29. Starting point: original owner's supplied Neweb archive.
290 regular files after omitting macOS archive metadata (289 tracked; one local editor settings file excluded by its existing ignore rule); original archive
remains unchanged. The source, legacy configurations, old editor, lockfiles
and historical generated public JS/source map are retained as reference. Two
playground sample input values were replaced with generic names. New root
.gitignore excludes environment files, private keys, dependency/build caches.
No runtime implementation was silently rewritten.

## Initial findings (static inspection only)

- Core version reports 0.9.6; package metadata includes 0.8.9 and 1.0.0.
  Confirm the actual compatible format/version instead of guessing.
- Typical runtime sequence: load JSON scene, resolve component definitions,
  instantiate scoped entities, run lifecycle hooks and connect services.
- The example is especially informative: class plus child function component
  and scene/entity scoped inputs. Establish that as a small executable test.
- `Neweb.running` appears to call the same getter recursively. Reproduce in a
  unit test, then fix lifecycle state within NEWEB-3; no behavior change yet.
- Legacy root Deno workspace task attempted to resolve the entire Solid/Vite
  dependency set and encountered registry connection errors. Separate no-npm
  maintenance config works without loading the old application.
- Editor side includes dynamic imports, worker dispatch, HTTP/WebSocket/RPC
  and schema-generation subprocesses with broad permissions. They are not
  verified for untrusted scenes or public hosting.
- Source scan for common credential patterns, personal email/absolute user
  paths and private key material found no obvious credentials; sample names
  were anonymized. This is not a full security or provenance audit.
- Preserve the original external import map initially; graph tool marks
  unsupported alias resolution as incomplete. Do not assume missing edges
  are genuine architecture defects. The original `web old` reference folder
  is retained but excluded from the pinned graph adapter because its path
  validator rejects spaces. This avoids renaming archived source merely for tooling.
- No prior runtime tests were found. The initial seed checks validate structure,
  not application behavior. Future measurements should distinguish actual
  runtime/type/build tests from retrieval/context/tool timings.

## Next milestones

1. Reproduce minimal Deno runtime startup/scene input/shutdown, pin minimal
   dependencies, and add independent tests.
2. Verify scope isolation and lifecycle cleanup.
3. Set a clear trust boundary for dynamic imports, RPC, and local editor.
4. Restore the editor's smallest scene inspector with real browser testing.
5. Owner confirms target audience, essential use case and license; verify
   third-party provenance before naming an open-source release.

No auto-deployment of application code or schedule is implied by this seed.


## Owner clarification, 29 Dec 2026

The original goal is to enable developers to make their own tools across
languages as far as practical. Similar to Godot resources, data is editable,
has a fixed schema, and can be injected into application code. The framework
owns resource distribution and update propagation. The editor is a consumer
of this resource framework, not the primary product. This makes resource
identity, schema validation, update ordering, isolation and protocol design
central to the recovery plan (NEWEB-9). Language neutrality is an intention,
not yet a verified feature. Preserve the existing Deno/TypeScript implementation
and test its actual limits instead of assuming they require a rewrite.


The owner further clarified that resources can contain source code. The
metadata identifies the relevant code generator/editor. This matches observed
archive evidence: `ResourceData` supports string content, the HTML example
contains markup, and editor tool metadata includes language-aware script
variants. The exact generator selection and execution semantics are not yet
verified. NEWEB-10 captures this crucial requirement: recover the mechanism,
prove one small deterministic generator, and document unsupported metadata;
keep code-as-data separate from explicit execution. Avoid inventing a language
or requiring a particular editor to use the resource protocol.

The culminating owner use case is to build an application itself from the
code-bearing and schema-validated data resources. NEWEB-8 requires one tiny
end-to-end application assembled from both via a registered generator and
checked independently. This is the intended product, not verified support.


The owner added two product analogies: enable applications like ComfyUI
through a stronger typed TypeScript composition model, and export the final
product from the authoring project as in Godot. This identifies a distinct
authoring/export/runtime boundary. NEWEB-11 requires a tiny typed composition,
deterministic export, and independent execution without the editor. A single
target is sufficient initially; neither a universal node IDE nor general
cross-language code generation is presumed. The original implementation
remains the starting point, not proof this export flow already exists.


The owner additionally confirmed that Neweb is Deno-driven and that an
application has a server and client by design. A compiled standalone host
executable, including a Windows .exe target, is a desired property of the
export. Keep the Deno host and generated client separated by a versioned
protocol; first verify a local compiled host serving that client, with no
authoring editor or additional Deno install required. Treat per-platform
execution as an explicit test gate, not a guarantee of current support.


The exporter was intended as a separate tool, strongly inspired by Godot.
Keep a stable project-snapshot input/artifact output contract; the editor may
invoke it and the export may run headlessly, while the actual runtime has no
dependency on the exporter. Decide package/repository boundaries based on
the recovered architecture instead of creating a second repository now.


## Preserved, not an active product (owner decision)

The owner primarily wants the existing work preserved online, with the
option for someone to build on it or for future projects to reuse it. The
core value hypothesis is schema-driven resources and strongly typed code
that consumes them, preferably TypeScript-first and Deno-driven. The owner
left the future direction open and is appropriately uncertain whether the
full editor/exporter framework is valuable in an AI-assisted development
workflow. Preserve the plan as optional recovery milestones; do not run
a recurring development worker or modernize the whole project on speculation.
If a real use case emerges, first compare the smallest resource lifecycle
with ordinary TypeScript and schema validation; measure developer/agent
effort, correctness and maintenance cost. Expand only if evidence warrants.
This is a public source archive, not a license grant or a production service.
