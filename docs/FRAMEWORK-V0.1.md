# Neweb framework v0.1 readiness (candidate)

The reusable, dependency-free Neweb runtime is separate from the historical
SolidJS/Vite editor, optional resource/compiler toolchain and a future 3D
workbench. No editor product or Babylon/Havok feature is included in this
framework work.

## Active release verification

Use Deno 2.9.9 and the existing maintenance configuration from a clean checkout:

```sh
deno task --config tools/maintenance.json --cwd . check:release
deno task --config tools/maintenance.json --cwd . test:runtime
deno task --config tools/maintenance.json --cwd . playground
deno task --config tools/maintenance.json --cwd . test:seed
deno task --config tools/maintenance.json --cwd . test:import-map
deno task --config tools/maintenance.json --cwd . check:boundaries
deno task --config tools/maintenance.json --cwd . test:boundaries
```

The first command strictly checks every `packages/engine/packages/**/*.ts`
source and declaration, the actual playground entry and dynamic component, and
all runtime test roots (including their imported fixtures). It does not
turn off TypeScript checking, weaken compiler options or fetch dependencies.
The runtime command executes the actual named suite under scoped file reads
and just loopback port 38091 for local HTTP/WebSocket integration tests.
The candidate passes 38 runtime tests. `test:seed` checks import integrity
separately; it is not runtime proof.

The original frozen seven-root active release closure is preserved: core/API/
definition index, native runtime, playground bootstrap/hello and original
runtime smoke suite. The 104-module closure had 351 strict diagnostics at the
original base and now has zero. A wider independent check of all 102 engine
TypeScript roots also passed. The complete historical configured workspace
is not certified; dependency resolution for the optional editor/compiler needs
its existing external toolchain, not installed by the core gate.

## API contracts and intentional corrections

- Scene-defined, entity/scene/app/thread observables and resources are scoped.
  Dynamic `createPath({name,url,type})` returns a real registered path; identical
  normalized name and URL reuse it, conflicts are rejected.
- Existing `ResourceConfiguration.tools.editor` metadata is the local schema
  boundary. Required fields, finite numbers/min/max/enum, string pattern/enum,
  booleans, object fields and array shapes are checked before accepted state
  changes; unsupported reference/bigint values fail explicitly. This is a
  bounded local JSON-data profile, not a complete JSON Schema interpreter.
  The typed `resource.typed(accepts)` handle exposes a stable scope/name key,
  clone-on-read snapshot, ordered revision, update and subscribe/dispose.
  Resource destruction invalidates retained handles. Reentrant updates during
  notification fail instead of allowing ambiguous revision ordering. Legacy
  `observable.data` remains an observational compatibility API; use validated
  `update` or typed handles for edits. Code stored as a string remains inert;
  generator execution/distribution needs separate acceptance.
- `registerMethod((value: unknown) => ..., config)` represents a runtime
  boundary. Narrow received values before using them. For a typed handler use
  `registerTypedMethod(handler, config, accepts)` where `accepts` is an explicit
  runtime type guard. Invalid inputs are rejected before invoking the handler.
- `rpc(selector, routingConfig).call(payload)` separates routing configuration
  (`local`, `engineId`, etc.) from payload, including false and zero. Optional
  per-call routing config is the second argument. Promise-returning handlers
  are awaited before publishing a correlated result. Component method
  registrations remain reusable when another engine loads the cached module.
- `inject("tool")` exposes the framework-neutral tool/tab manager. Tool focus
  can be empty, tab refs can be absent before creation, and optional schema
  adapter setup is not falsely marked initialized. The UI adapter lifecycle
  creates/mounts, renders and destroys actual refs; test double evidence is
  not proof of DOM or a specific UI framework. Tool consumers can use
  `getComponentSelectors(type)` to enumerate registered selectors safely,
  including separately stored UI managers and empty component categories.
- Configured child Worker scenes have isolated execution contexts and RPC
  data passes as serializable values, not shared object identity. See
  [threading](THREADING.md) for the actual Deno Worker/HTTP evidence and
  browser limitations.

## Trust boundary

The loopback host is a trusted local development service. Remote HTTP and
WebSocket accept correlated, exposed RPC calls rather than arbitrary engine
control commands. Production/staging ID allowlists fail closed without
entries; IDs are **not credentials or authenticated identities**. No public
binding, production authentication, authorization or browser deployment is
claimed. Native plugins and generated source remain executable code and need
separate review and sandboxing.

## Not part of this acceptance

The historical editor also passes its existing real Chromium smoke test
against a loopback backend: engine running, Content Browser, Monaco, Terminal
and Detail visible, Methods opened, no page errors, failed or external HTTP
requests. This is a startup and interaction smoke test, not full editor
acceptance or proof of browser Worker-to-UI data transfer.

The complete editor, browser Worker-to-UI integration, versioned resource
update propagation, schema/code-generator/exporter and future application
workbenches have separate acceptance criteria. Keep those tasks open.
Freeze the framework version only after independent review of exact patches,
tests and remaining scope, rather than declaring the whole product complete
from type checking alone.

## Layer directions

The existing `def` contains language-neutral contracts. `api` exposes typed
component contracts; `core` implements runtime behavior. Adapters may consume
runtime/contracts; `editor` may compose adapters and runtime; a future
exporter must not import editor internals. Core may not import a DOM framework,
Babylon/Havok, adapter, editor, exporter, or external runtime dependency.
The Deno-resolved graph checker is deliberately narrow; the architecture
generator remains the visualization/analysis tool. It records source paths
and code/type edge kinds. Historical `api/api.d.ts` -> `core/index.d.ts` is an
explicit type-only compatibility exception; reverse runtime-to-api type edges
create an existing cross-layer type cycle, not a claim that the entire graph
is acyclic. A new back edge or runtime-to-adapter import is rejected. Synthetic
negative tests exercise forbidden import and cycle detection. Dynamic imports
are separately constrained by runtime/path permissions and tested scenarios.
