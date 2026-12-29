import type {
  ResourceData,
  ScopeDef,
  NamespaceDef
} from "./index.d.ts";
export interface InputDef {
  name: string;
  data: ResourceData;
  namespace?: NamespaceDef;
  scope?: ScopeDef;
}
