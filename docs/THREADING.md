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

In the current framework candidate, native Deno configured child Workers
complete startup, run in distinct execution contexts, and return correlated
RPC results to the root. A second test starts a Deno server Worker and a Deno
client Worker in independent engines, connects their root runtimes using
loopback HTTP and receives a structured payload from the server Worker in the
client Worker. Both root pending result maps are empty at the end. Separate
real loopback HTTP and WebSocket tests check guarded client-initiated RPC,
invalid/missing methods and result correlation. No public networking is used.

The runtime has a configurable `requestTimeoutMs` scene setting (default
15,000 ms; valid 10–120,000 ms). Requests that do not settle time out and
release their result slots. Shutdown settles outstanding requests; wrong
result actions and late results do not overwrite a completed request. Forwarded
Worker requests have an independent root correlation rather than reusing the
child's ID in the root result map.

The actual **browser Worker – UI** leg still requires independent real browser
execution. A browser-compatible fixture was transpiled with the existing
lock-pinned TypeScript compiler and a local loopback bridge was verified.
The original editor separately passes its Chromium startup and interaction
smoke test; that test does not execute this specific cross-runtime Worker
fixture. The Deno Worker proof is not a browser compatibility claim. Other
remaining areas include automatic versioned
resource distribution, arbitrary host-to-client RPC, native worker-side UI
boundaries and public-authenticated transport. Engine-ID allowlists are
*not* authentication; do not expose this experimental service publicly.

See [framework verification and scope](FRAMEWORK-V0.1.md) for executable checks.

## Owned worker stops

Subscribe on a `Neweb` instance before or after startup:
`const unsubscribe = engine.subscribeWorkerStop(event => { /* handle stop */ });`
The returned function removes only that listener. The readonly typed event has
`threadId`, `threadName`, and `reason` (`error`, `messageerror`, or
`requested`); optional detail is reserved and currently omitted to avoid
leaking native exception paths. The owning manager observes native
`error` / `messageerror` and reports framework-requested child termination;
each owned child identity is reported once. The stop removes its UUID/name
aliases and remote method metadata, fails its outstanding addressed requests,
and leaves other child Workers running. The existing manager also acknowledges
its owned `destroyThread` and `destroyAll` requests. Normal application
shutdown asks the manager to stop its children before terminating the manager,
with a bounded fallback if it cannot acknowledge. Stops are notifications,
not remote RPC commands, and are not accepted from a child or the network.
A silent native exit (including a Worker calling `close()`) is not universally
observable. A finite request timeout remains the fallback; there is no invented
stop reason or restart guarantee. Graceful application-level child hook
execution is not promised by native `terminate()`.
