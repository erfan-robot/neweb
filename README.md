# Neweb

Neweb is an experimental, scene-driven TypeScript application framework and
visual editor prototype. The original source has been recovered from an older
project. This is a **recovery baseline**, not a supported production release or
a completed open-source distribution. The project is deliberately preserved as
a public recovery base, with no active development schedule at this time. The
roadmap captures optional next steps if a real use case emerges. Do not infer
that the large original editor/exporter vision is a committed implementation.

## Product vision (owner clarified)

Give developers a way to build their own tools around editable **resources**,
inspired by Godot. A resource has a defined schema and stable identity.
Resources may contain structured data **or source code**. Metadata identifies
which registered editor or code generator should handle a resource. The goal
is to assemble an application itself out of these resources; the generator
produces target artifacts rather than making users manually duplicate source.
Applications and tools can consume or inject the resource, and Neweb should
manage its distribution and updates. The original implementation uses
JSON scenes, reusable entities, components, scoped inputs, resources, events,
signals and RPC methods; the Deno host and SolidJS editor are two consumers of
that model.

The owner describes the desired experience as ComfyUI-like extensibility with
stronger TypeScript types, not restricted to AI workflows. An explicit
Godot-inspired exporter should separate the editable resource/scene project
from the final independently runnable artifact. The exporter is a separate
headless-capable tool with a versioned project input and artifact output
contract, not a required editor or core-runtime dependency. Applications consist of a
server and client by design. Deno drives the runtime and build, including a
standalone host executable as an export target (Windows .exe to be verified
separately). Begin with one local Deno host and generated web client before
generalizing.

The language-neutral goal is a versioned data/communication contract, not a
claim that other language runtimes already work. Start with one reproducible
local resource lifecycle and one deterministic code generator in Deno/TypeScript;
loading a code-bearing resource must not execute it implicitly. Only then expand the editor or
evaluate another language adapter. This is not a new programming language or
a demand to replace existing tools. Release license and third-party
provenance remain open decisions.

| Area | Source |
|---|---|
| Scene runtime / factories / loaders | [core](packages/engine/packages/core/) |
| Definitions and public API | [def](packages/engine/packages/def/), [api](packages/engine/packages/api/) |
| Example scene | [playground](playground/) |
| Deno editor services | [editor-deno](packages/editor/packages/deno/) |
| Web editor | [editor-web](packages/editor/packages/web/) |
| Earlier UI experiments | [web old](packages/editor/packages/web%20old/) |

## Development tools

Requires Git and Deno 2. Use the separate maintenance config so the legacy
workspace does not automatically resolve its historical frontend packages:

```sh
git clone --recurse-submodules https://github.com/erfan-robot/neweb.git
cd neweb
deno task --config tools/maintenance.json --cwd . plan next
deno task --config tools/maintenance.json --cwd . plan validate
deno task --config tools/maintenance.json --cwd . test:seed
deno task --config tools/maintenance.json --cwd . plan:roadmap
deno task --config tools/maintenance.json --cwd . architecture:setup
deno task --config tools/maintenance.json --cwd . architecture:generate
deno task --config tools/maintenance.json --cwd . architecture:quality
```

Local generated views: `dist/plantool-pages/index.html` (roadmap),
`dist/architecture/architecture.html` (interactive graph),
`dist/architecture/architecture.svg` and `dist/quality/quality.html` (advisory).
[GitHub Actions](https://github.com/erfan-robot/neweb/actions) builds the
downloadable read-only reports. GitHub Pages is optional; the reporting
workflow can publish only the reports once Pages has been enabled and the
manual publish workflow is run. It does not publish or start the application.

The graph describes committed TypeScript/JavaScript, not a complete runtime
call graph. The original external import map and workspace aliases are
currently outside the generator's static resolution capability. The preserved
legacy folder with a space in its name is excluded from graph scope because
the pinned generator rejects that path; no legacy source was removed. Its findings
are advisory, not proof of failure or correctness.

## Recovery status

The seed checks exercise the archived scene/config structure and local
reference paths, **not** the legacy runtime or UI. The archived root tasks
may attempt to install a large set of outdated dependencies; the editor
contains broad-permission legacy scripts and dynamic RPC. Do not start it as
a public service. The reproducible playground runtime and safe local startup
will be restored in the tracked milestones.

See [development seed](docs/DEVELOPMENT-CONTEXT-SEED.md) for what was preserved,
the measured starting point and the recovery plan. No license has been selected
yet, and third-party components/attribution still need review before a formal
open-source release.
