import type { NamespaceDef, UUIDDef } from "./index.d.ts";

export interface HostConnectionGuard {
  engineId: UUIDDef;
  name?: string;
  namespace?: NamespaceDef;
}
