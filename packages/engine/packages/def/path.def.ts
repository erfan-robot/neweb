import type { AssetDefinition, NamespaceDef } from "./index.d.ts";

export type PathTypes =
  | "maintained"
  | "asset"
  | "library"
  | "module"
  | "scene"
  | "component"
  | "uiComponent"
  | "resourceData"
  | "resourceDefinition"
  | "tool"
  | "schema";

export interface PathDef {
  name: string;
  href: string;
  type?: PathTypes;
  asset?: AssetDefinition;
  namespace?: NamespaceDef;
}
