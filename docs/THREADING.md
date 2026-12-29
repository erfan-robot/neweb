# Scene-configured concurrency

Neweb's original architecture separates scene composition, typed component
inputs, resources, events and RPC from presentation. That separation makes
it possible to place non-UI work in a named worker scene without rewriting
the component's normal lifecycle and input-access code.

A scene can specify its intended execution context:

```json
{
  "config": {
    "thread": { "name": "background" }
  }
}
```

This is a fragment, not a complete application scene. The historical
[offscreen example](../packages/editor/packages/web/public/scenes/offscreen.scene.json)
uses this mechanism. `singleThread: true` is a configuration for loading
scenes locally rather than through additional workers.

## How the original implementation is intended to work

- [Scene factory](../packages/engine/packages/core/factory/scene.factory.ts):
  reads the runtime and thread name from scene configuration and delegates
  loading when necessary.
- [Worker factory](../packages/engine/packages/core/factory/worker.factory.ts)
  and [thread manager](../packages/engine/packages/core/thread/thread.manager.ts):
  create and track module workers by name/ID and send messages using
  `postMessage`. The worker bootstraps a separate Neweb instance and loads
  its scene definition.
- [Communication object](../packages/engine/packages/core/objects/communication.object.ts),
  [RPC factory](../packages/engine/packages/core/factory/rpc.factory.ts)
  and [server/client transport](../packages/engine/packages/core/objects/server.client.communication.object.ts):
  route addressed commands and results locally or through HTTP/WebSocket;
  the declared remote-method metadata and typed inputs provide a basis for
  communication across server and browser execution contexts.

The longer-term picture is:

```text
Deno server worker(s) <-> server runtime <-> HTTP / WebSocket
                                      <-> browser runtime <-> browser worker(s)
                                                           <-> UI components
```

Workers have separate execution contexts, so messages must be transferable
or serializable and code must not assume shared mutable object identity.
Browser DOM operations belong on the UI thread. Unsupported platform APIs
can raise ordinary runtime errors; Neweb does not currently prove that a
component is thread-safe or automatically move incompatible APIs.

## What was verified

On 29 December 2026, the restored runtime's three existing Deno tests passed.
A separate local-only probe added a named worker to a minimal scene and
observed a real `DedicatedWorkerGlobalScope` running a Neweb component with
the configured input value (not its default). However, the subsequent
`loadSceneFromUrl` completion message was not routed back to the main
runtime; the probe required a timeout to stop. Worker lifecycle/completion
routing therefore needs further work. The probe did not require a server
or a paid service.

The original HTTP/WebSocket and local worker routing code exists, but
successful end-to-end data delivery between a Deno worker and a browser
worker, automatic resource distribution/updates, cross-worker error
propagation and clean worker shutdown are not established by this test.
Treat this as a promising experimental concurrency model rather than a
production-ready distributed runtime.
