import type {
  ComponentDef,
  InputDef,
  ScopeDef,
  ConnectionDef,
  ResourceDataDefInline,
  ResourceDataDefinitionUrl,
  ResourceDataSchemaUrl,
  ResourceDataDataUrl,
  SignalDef,
  EventDef
} from "./index.d.ts";

export type EntityScope = Exclude<ScopeDef, "app" | "thread" | "scene">;

export interface EntityConnectionDef extends ConnectionDef {
  scope: EntityScope;
}

export interface EntityInputDef extends InputDef {
  scope?: EntityScope;
}

export interface EntityEventDef extends EventDef {
  scope?: EntityScope;
}

export interface EntitySignalDef extends SignalDef {
  scope?: EntityScope;
}
export interface EntityResourceDataDefInline extends ResourceDataDefInline {
  scope?: EntityScope;
}

export interface EntityResourceDataDefinitionUrl extends ResourceDataDefinitionUrl {
  scope?: EntityScope;
}
export interface EntityResourceDataSpecUrl extends ResourceDataSchemaUrl {
  scope?: EntityScope;
}
export interface EntityResourceDataDataUrl extends ResourceDataDataUrl {
  scope?: EntityScope;
}

export type EntityResourceDef = EntityResourceDataDefInline | EntityResourceDataDefinitionUrl | EntityResourceDataSpecUrl | EntityResourceDataDataUrl;

export interface EntityDef {
  uid?: string | number;
  entities?: EntityDef[];
  components?: ComponentDef[];
  resources?: EntityResourceDef[];
  connections?: EntityConnectionDef[];
  inputs?: EntityInputDef[];
  events?: EntityEventDef[];
  signals?: EntitySignalDef[];
}
