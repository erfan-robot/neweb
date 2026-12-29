import type { VersionDef } from "./index.d.ts";

export interface NamespaceDef {
  name: string;
  package?: string;
  version?: VersionDef;
}