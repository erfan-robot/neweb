# Neweb

**A Deno-first, schema-driven application framework inspired by Godot.**

Neweb explores how developers can assemble their own applications and tools
from typed resources, reusable components and JSON scenes. The same resource
model can be consumed by TypeScript code, edited visually and used as input
for code generators.

[Quick start](#quick-start) · [Architecture](#architecture) ·
[Development tools](#development-tools) · [MIT License](LICENSE)

[Roadmap](https://erfan-robot.github.io/neweb/) · [Architecture graph](https://erfan-robot.github.io/neweb/architecture/architecture.html) · [Code quality](https://erfan-robot.github.io/neweb/quality/quality.html)

![The original Neweb editor running locally: Content Browser, Monaco code editor, Terminal, Detail panel and a connected Deno backend](docs/images/editor.png)

*The restored original editor, running with a local Deno server and SolidJS
client. This is a working preview, not a mockup.*

## Why Neweb?

The goal is to make domain-specific tools, editors and applications easier to
build without tying their data to one particular UI. Inspired by Godot's
scene and resource model, Neweb separates application composition from
implementation:

- **Resources:** schema-driven data or source code, with stable identity and
  metadata describing which editor or code generator handles them.
- **Scenes:** JSON compositions of entities, components and scoped inputs,
  allowing components to be reused in different applications.
- **TypeScript components:** typed access to inputs, injected services,
  resource data, lifecycle hooks, events and RPC.
- **Client and server:** a Deno runtime and a visual SolidJS editor built
  around the same application model.

The longer-term idea is to export applications into independent executables
and generated clients, while retaining a language-neutral resource and
communication format. The exporter is intended to be separate from the
runtime and editor. Those are design goals, not complete features.

### Scene-configured concurrency

Keep UI components on the UI thread and put data acquisition, computation or
other non-UI components into separately configured scenes. Inspired by Godot,
Neweb's aim is to let developers choose where a scene runs in JSON rather than
writing worker startup and message-routing boilerplate in each component.

A scene can name a background worker with `config.thread.name`; Neweb's core
contains a worker manager, scoped inputs and RPC/message routing. The broader
design connects **Deno server workers and browser workers** over the
client/server transport, so data and calls can move between execution contexts
without coupling the data model to the UI.

Configured Deno Worker scenes now complete startup and return correlated RPC
results. A separate local test transfers a structured payload between a Deno
server Worker and a distinct Deno client Worker through guarded loopback HTTP.
The browser Worker path still requires a genuine browser test; the Deno
success does not establish browser compatibility. Worker code must remain
compatible with its environment (for example, DOM APIs are unavailable inside
browser workers). This is not automatic thread-safety or transparent sharing
of arbitrary mutable objects.

See [threading architecture and current limitations](docs/THREADING.md).

See the [original vision and design boundaries](docs/VISION.md) for details.

## Project status

Neweb is an experimental application framework being developed toward a
reusable v0.1 foundation. It began as a personal prototype and has since
undergone an AI-assisted restoration and substantial runtime improvements.

**Verified in the current framework candidate:**

- Strict TypeScript checks for the active engine, playground and runtime tests.
- 38 automated runtime tests covering scene loading, lifecycle, scoped
  resources, typed RPC, local transport, Worker communication and UI adapters.
- The original editor starts against a local Deno backend in a real Chromium
  browser; its Content Browser, Monaco editor, Terminal and Detail panels
  are accessible, and the Methods menu opens.
- The core playground needs zero third-party runtime dependencies; the optional
  editor uses a separately locked toolchain.

**Still experimental:** real browser Worker-to-UI integration, general
resource distribution, schema/code generation, standalone export and
cross-language adapters. Neweb is not production-ready or a supported public
server. A completed core check does not certify the full historical workspace.

[Issues](https://github.com/erfan-robot/neweb/issues), pull requests and forks
are welcome. Development can continue in response to concrete use cases and
community feedback.

## Quick start

Requires Git and Deno 2 (verified with Deno 2.9.9); the optional web-editor
installation also needs npm. The repository uses Deno's native
[workspace configuration](deno.json) for its package hierarchy. For the
dependency-free core checks, use the isolated maintenance configuration
below rather than resolving the entire historical workspace.

```sh
git clone --recurse-submodules https://github.com/erfan-robot/neweb.git
cd neweb
deno task --config tools/maintenance.json --cwd . check:release
deno task --config tools/maintenance.json --cwd . playground
deno task --config tools/maintenance.json --cwd . test:runtime
```

The example loads a JSON scene with two entities, injects a logger and reads
scoped input values into the components. It starts and shuts down without
external packages. The strict release check covers every engine TypeScript
source/declaration, playground and runtime fixtures. The runtime suite uses
only one loopback port for HTTP/WebSocket tests; no remote dependencies or
public networking. See [framework verification and API contracts](docs/FRAMEWORK-V0.1.md).

### Open the original editor

Start the local server and client in separate terminals:

```sh
# Terminal 1, repo root
deno task --config tools/maintenance.json --cwd . preview:backend

# Terminal 2, repo root
cd packages/editor/packages/web
npm ci --ignore-scripts
npm run preview:dev
```

Open **http://127.0.0.1:5173/**. The editor connects to the server on
loopback ports 8000 and 8001. Stop either process with Ctrl+C.

> **Local development only.** The preview does not run the old broad-permission
> schema-generator subprocess. Do not expose it on a public server. The
> optional Vite build toolchain needs local filesystem, environment and native
> library access and permission to execute its installed esbuild binary; the
> backend runs without write or subprocess permissions.

## Architecture

```text
JSON scene + typed resources
             |
       Neweb runtime (Deno)
       /                  \
component lifecycle    local HTTP / WS
and scoped services           |
                        SolidJS editor
```

| Area | Source |
|---|---|
| Scene runtime, factories and loaders | [Core](packages/engine/packages/core/) |
| Definitions and typed component API | [Definitions](packages/engine/packages/def/), [API](packages/engine/packages/api/) |
| Runnable example | [Playground](playground/) |
| Deno editor services | [Editor backend](packages/editor/packages/deno/) |
| Original editor UI | [Web client](packages/editor/packages/web/) |
| Historical UI experiments | [Earlier web editor](packages/editor/packages/web%20old/) |

The [example component](playground/hello.component.ts) and its
[scene definition](playground/playground.scene.json) are a useful entry point
for understanding how composition and scoped inputs work.

## Development tools

Neweb includes the same Git-native planning and architecture tooling used
across the other projects. Neither is required by the application runtime.

| Tool | Purpose | Where to find it |
|---|---|---|
| [Plantool](https://github.com/erfan-robot/plantool) | Tickets, milestones, acceptance and dependencies | [Neweb plan](.plan/), [configuration](.plan/config.json) |
| [Der Architektur-Generator](https://github.com/erfan-robot/der_architektur_generator) | Generated architecture graph, context and code-quality findings | [Neweb architecture configuration](architecture.config.json) |
| [GitHub Actions](https://github.com/erfan-robot/neweb/actions) | Repeatable tests and read-only reports | [Report workflow and artifacts](https://github.com/erfan-robot/neweb/actions/workflows/reports.yml), [Editor smoke tests](https://github.com/erfan-robot/neweb/actions/workflows/preview.yml) |

### Reports

The report workflow builds a downloadable `neweb-read-only-reports` artifact
from the actual Git revision. The same read-only reports are published online on
GitHub Pages:

- [Roadmap](https://erfan-robot.github.io/neweb/)
- [Architecture graph](https://erfan-robot.github.io/neweb/architecture/architecture.html)
- [Code quality](https://erfan-robot.github.io/neweb/quality/quality.html)

Pages is for reports only, not the Neweb application or RPC server. On a fork,
enable GitHub Pages with **GitHub Actions** as its source to publish these reports.
All three reports can also be generated locally:

```sh
deno task --config tools/maintenance.json --cwd . plan next
deno task --config tools/maintenance.json --cwd . plan validate
deno task --config tools/maintenance.json --cwd . plan:roadmap
deno task --config tools/maintenance.json --cwd . architecture:setup
deno task --config tools/maintenance.json --cwd . architecture:generate
deno task --config tools/maintenance.json --cwd . architecture:check-graph
deno task --config tools/maintenance.json --cwd . architecture:quality
```

Open `dist/plantool-pages/index.html`, `dist/architecture/architecture.html`
or `dist/quality/quality.html` locally. The architecture graph is static
analysis, not a complete runtime call graph; unsupported legacy aliases and
paths are marked or excluded rather than guessed. The local import map is
mirrored in `deno.json` for static analysis; CI checks consistency and three
known import edges against the exact Git revision. Architecture and
code-quality reports are advisory and do not replace the strict release
check or runtime tests. The full historical workspace, including optional
editor/compiler dependencies, remains outside that strict core gate. The
historical source is preserved.

## Tests and dependency notes

```sh
deno task --config tools/maintenance.json --cwd . test:seed
deno task --config tools/maintenance.json --cwd . test:import-map
deno task --config tools/maintenance.json --cwd . check:contracts
deno task --config tools/maintenance.json --cwd . check:release
deno task --config tools/maintenance.json --cwd . check:boundaries
deno task --config tools/maintenance.json --cwd . test:boundaries
deno task --config tools/maintenance.json --cwd . test:runtime
```

CI also installs the isolated web lock without lifecycle scripts and runs the
real editor in Chromium. The updated editor package graph reported **zero
known vulnerabilities** in npm audit on 2026-12-29. This is not a security
guarantee; the legacy root workspace and archived sources are not installed
or executed by the preview.

See the [recovery seed](docs/DEVELOPMENT-CONTEXT-SEED.md) for historical findings
and the starting point.

## License

Neweb's original project code is available under the [MIT License](LICENSE).
Third-party code, packages, assets and vendored/generated bundles retain their
respective licenses and attribution requirements; the root MIT license does
not relicense third-party material. Provenance and notices for the historical
archive still need review before distributing a packaged release.
