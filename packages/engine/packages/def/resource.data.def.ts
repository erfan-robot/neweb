import type {
  NamespaceDef,
  PathTypes,
  ResourceData,
  Runtime,
  ScopeDef
} from "./index.d.ts";

export type ResourceDataPathType = Extract<PathTypes, "resourceData" | "schema" | "resourceDefinition">;

export type ResourceDataDefType = "inline" | ResourceDataPathType;

export interface ResourceBase {
  type: ResourceDataDefType;
}

export interface ResourceDataUrl extends ResourceBase {
  type: ResourceDataPathType;
  name: string;
  namespace?: NamespaceDef;
};

export interface ResourceDataDefInline extends ResourceBase {
  type: "inline";
  id?: string | number;
  name: string;
  namespace?: NamespaceDef;
  scope?: ScopeDef;
  runtime?: Runtime;
  data: ResourceData;
}

export interface ResourceDataDataUrl extends ResourceDataUrl {
  type: "resourceData";
  url: string;
}

export interface ResourceDataSchemaUrl extends ResourceDataUrl {
  type: "schema";
  url: string;
}

export interface ResourceDataDefinitionUrl extends ResourceDataUrl {
  type: "resourceDefinition";
  url: string;
}

export type ResourceDataLazy = ResourceDataSchemaUrl | ResourceDataDataUrl | ResourceDataDefinitionUrl;

export type ResourceDataDef = ResourceDataDefInline | ResourceDataLazy;
