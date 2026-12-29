import type { NamespaceDef, ScopeDef, UUIDDef } from "./index.d.ts";

export type BindTarget = "app"
  | "thread"
  | "scene"
  | { entityId: number | string };

export type StreamType = "read" | "write" | "sync";

export type ConnectableTypes = "input" | "event" | "signal";

export type ConnectableDef = {
  type: ConnectableTypes;
  name: string;
  namespace?: NamespaceDef;
};

export interface ConnectionDef {
  uid?: string | number | UUIDDef;
  name: string;
  namespace?: NamespaceDef;
  scope: ScopeDef;
  from: ConnectableDef;
  to: ConnectableDef;
  stream?: StreamType;
}