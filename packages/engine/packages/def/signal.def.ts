import type { ScopeDef, NamespaceDef } from "./index.d.ts";

export interface SignalDef {
  name: string;
  data?: null;
  namespace?: NamespaceDef;
  scope?: ScopeDef;
}
