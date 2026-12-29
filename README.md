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
a demand to replace existing tools. Neweb's original project code is MIT-licensed; third-party
provenance still requires review.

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

## Quick start (local recovery preview)

The sample scene uses only Deno and local TypeScript, with zero third-party
runtime dependencies. Start and stop it explicitly:

```sh
deno task --config tools/maintenance.json --cwd . playground
deno task --config tools/maintenance.json --cwd . test:runtime
```

To explore the original editor, start the actual local client and server in
two terminals. The optional editor build requires npm for the isolated,
integrity-locked frontend installation; Deno runs the backend and Vite.

```sh
# Terminal 1, repo root
deno task --config tools/maintenance.json --cwd . preview:backend

# Terminal 2, repo root
cd packages/editor/packages/web
npm ci --ignore-scripts
npm run preview:dev
```

Open **http://127.0.0.1:5173/**. The original Content Browser, Monaco editor,
Terminal and Detail panels connect to the local Neweb backend. Ctrl+C stops
each command. The dev toolchain uses locally installed third-party UI and
compiler packages; it requires read/environment/native-library access and
permission to execute the installed esbuild binary. The backend has no
external packages, network access only to the loopback listeners and no
subprocess or write permissions. The preview intentionally excludes the old
schema generator that launches a broad-permission subprocess. Do not expose
this preview on a public server: authentication, RPC validation, editor
resource editing, exporting, full typechecking and lifecycle cleanup of
legacy UI signals are not release-certified.

The isolated web installation drops unused legacy dependencies and uses
Vite 7.3.8 plus a pinned parse5 8.1.1 security override (the Solid JSX
compiler still has an older dependency range). The full npm audit of the
new editor lock reported **0 known vulnerabilities** on 2026-12-29.
This is not a guarantee of application security. The historical root Deno
workspace and unused sources remain preserved, but are not installed or
executed by the recovery preview. Do not use the historical broad-permission
root tasks by default.

See [development seed](docs/DEVELOPMENT-CONTEXT-SEED.md) for what was preserved,
the measured starting point and the recovery plan.

## License

Neweb's original project code is available under the [MIT License](LICENSE).
Third-party code, packages, assets and vendored/generated bundles retain their
respective licenses and attribution requirements; the root MIT license does
not relicense third-party material. Provenance and notices for the historical
archive still need review before distributing a packaged release.
