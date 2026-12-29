import type {
  ResourceData,
  ScopeDef,
  NamespaceDef
} from "./index.d.ts";

export type EventResourceData = Exclude<ResourceData, null>;

export interface EventDef {
  name: string;
  data: EventResourceData;
  namespace?: NamespaceDef;
  scope?: ScopeDef;
}
