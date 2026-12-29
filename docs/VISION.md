# Neweb product vision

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

Scene composition should also make concurrency explicit. Keep UI-side
components on the UI thread, while independent data acquisition and compute
components can live in named worker scenes. The framework is intended to
route serialized data and RPC between server-side Deno workers and
browser-side workers, with the same component abstractions rather than
per-application thread plumbing. This remains a design goal for the complete
cross-runtime path; see [THREADING.md](THREADING.md) for verified boundaries.

The language-neutral goal is a versioned data/communication contract, not a
claim that other language runtimes already work. Start with one reproducible
local resource lifecycle and one deterministic code generator in Deno/TypeScript;
loading a code-bearing resource must not execute it implicitly. Only then expand the editor or
evaluate another language adapter. This is not a new programming language or
a demand to replace existing tools. Neweb's original project code is MIT-licensed; third-party
provenance still requires review.

