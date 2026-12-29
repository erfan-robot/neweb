import type {
  Logger,
  NewebApp,
  NewebComponentDef,
  NewebEntity,
  NewebPath,
  NewebResource,
  NewebRrpc,
  NewebScene,
  ScopeDef,
  NewebTool,
  ResourceConfiguration,
  NewebComponentMeta,
  NamespaceDef,
  PathTypes,
  ComponentBuilder,
  NewebConfig,
  NewebComponentObject,
  ComponentType,
  ComponentSelectorMain,
  NewebLibraryObject,
  Observable,
  InputDef,
  EventDef,
  SignalDef,
  UiComponentConnection,
  UIComponentProps,
  NewebUiComponentRef,
  NewebUiComponentFunction,
  NamespaceBuilder,
  IObservable,
  CreateRpcCallConfig,
  CreateRpcParams,
  ComponentSelectorString,
  UiComponentUid,
  UiComponentRef,
  NewebUiComponentManager,
} from "./api.d.ts";

export type InputDefMap = Map<string, Observable<InputDef>>;
export type EventDefMap = Map<string, Observable<EventDef>>;
export type SignalDefMap = Map<string, Observable<SignalDef>>;

export type NewebUiComponentData = {
  scene?: NewebScene,
  entity?: NewebEntity,
  connection?: Set<UiComponentConnection>;
};

export interface NewebUiComponentProps extends UIComponentProps, Record<string, unknown> {
  uid?: UiComponentUid;
  context?: NewebUiComponentRef;
  data?: NewebUiComponentData;
  children?: UiComponentRef["ref"][];
}

export type GetComponentConfig = {
  uid?: number | string;
  group?: string;
};

export type GetComponentParamType = "uid" | "group" | "name" | "type";
export type GetComponentBase = {
  by: GetComponentParamType;
}

export type GetComponentByTypeUiParam = { by: "type", type: "ui" };
export type GetComponentByTypeAutoAllParam = { by: "type", type: "auto" };
export type GetComponentByTypeAutoCalculatedParam = { by: "type", type: "auto", calculatedType: Exclude<ComponentType, "ui" | "auto"> };
export type GetComponentByTypeParamBase = { by: "type", type: Exclude<ComponentType, "ui" | "auto"> };

export type GetComponentByTypeUiComponent = (params: GetComponentByTypeUiParam) => Map<ComponentBuilder, NewebUiComponentFunction>;
export type GetComponentByTypeComponent = (params: GetComponentByTypeParam) => Map<ComponentBuilder, NewebComponentMeta>;

// Subdomain-Typen für "by: type"
export type GetComponentByTypeParam =
  | GetComponentByTypeUiParam
  | GetComponentByTypeAutoAllParam
  | GetComponentByTypeAutoCalculatedParam
  | GetComponentByTypeParamBase

// Mapping für "by: type"
export type GetComponentByTypeReturnType<T extends GetComponentByTypeParam> =
  T extends GetComponentByTypeUiParam
  ? Map<ComponentBuilder, NewebUiComponentFunction>
  : T extends GetComponentByTypeAutoAllParam
  ? Map<ComponentBuilder, NewebComponentMeta>
  : T extends GetComponentByTypeAutoCalculatedParam
  ? Map<ComponentBuilder, NewebComponentMeta>
  : T extends GetComponentByTypeParam
  ? Map<ComponentBuilder, NewebComponentMeta>
  : never;


export type FindComponentByType = <T extends GetComponentByTypeParam>(
  params: T
) => GetComponentByTypeReturnType<T>;


export type GetComponentByUidParam = { by: "uid", uid: number | string };
export type GetComponentByGroupParam = { by: "group", group: string };
export type GetComponentMetaParam = { by: "name", name: ComponentBuilder };

export type GetComponentBaseParam =
  | GetComponentByUidParam
  | GetComponentByGroupParam
  | GetComponentMetaParam;

export type GetComponentByUid = (params: GetComponentByUidParam) => NewebComponentObject | undefined;
export type GetComponentByGroup = (params: GetComponentByGroupParam) => Map<ComponentBuilder, NewebComponentMeta>;
export type GetComponentMeta = (params: GetComponentMetaParam) => NewebComponentMeta;

export type GetComponentBaseReturnType<T extends GetComponentBaseParam> =
  T extends GetComponentByUidParam
  ? NewebComponentObject | undefined
  : T extends GetComponentByGroupParam
  ? Map<ComponentBuilder, NewebComponentMeta>
  : T extends GetComponentMetaParam
  ? NewebComponentMeta
  : never;

export type FindComponentBase = <T extends GetComponentBaseParam>(
  params: T
) => GetComponentBaseReturnType<T>;

export type GetComponentParam = GetComponentBaseParam | GetComponentByTypeParam;

export type FindComponentDictionary<T extends GetComponentParam> = T extends GetComponentBaseParam
  ? FindComponentBase
  : T extends GetComponentByTypeParam
  ? FindComponentByType
  : never;

export type FindComponentReturnType<T> =
  T extends GetComponentByUidParam
  ? NewebComponentObject | undefined
  : T extends GetComponentByGroupParam
  ? Map<ComponentBuilder, NewebComponentMeta>
  : T extends GetComponentMetaParam
  ? NewebComponentMeta
  : T extends GetComponentByTypeUiParam
  ? Map<ComponentSelectorMain, NewebUiComponentManager>
  : T extends GetComponentByTypeAutoAllParam
  ? Map<ComponentBuilder, NewebComponentMeta>
  : T extends GetComponentByTypeAutoCalculatedParam
  ? Map<ComponentBuilder, NewebComponentMeta>
  : T extends GetComponentByTypeParamBase
  ? Map<ComponentBuilder, NewebComponentMeta>
  : never;

export type FindComponent = <T extends GetComponentParam>(
  params: T
) => FindComponentReturnType<T>;

export type ComponentDictionaryByGroup = Map<string, Map<ComponentSelectorString, NewebComponentMeta>>;
export interface ComponentDictionaryByTypeBase {
  type: ComponentType;
}

export interface ComponentDictionaryByTypeUi extends ComponentDictionaryByTypeBase {
  type: "ui";
  components: Map<ComponentSelectorString, NewebUiComponentFunction>;
}

export interface ComponentDictionaryByTypeAuto extends ComponentDictionaryByTypeBase {
  type: "auto";
  components: Map<ComponentSelectorString, NewebComponentMeta>;
}

export type ComponentDictionaryByType<T extends ComponentType =
  ComponentType> = Map<T, Map<ComponentSelectorString, NewebComponentMeta>>;

export type CreateInput = <T>(
  input: NamespaceBuilder, params?: {
    data: T;
    scope?: ScopeDef;
  }) => IObservable<T>;

export type CreateEvent = <T>(
  event: NamespaceBuilder, params?: {
    data: T;
    scope?: ScopeDef;
  }) => IObservable<T>;

export type CreateSignal = (
  signal: NamespaceBuilder,
  params?: {
    data?: null;
    scope?: ScopeDef;
  }) => IObservable<void | undefined | null>;


export type PathParams = {
  name: string;
  url: URL;
  namespace?: NamespaceDef;
  type?: PathTypes;
};
export type CreatePath = (params: PathParams) => NewebPath;

export type CreateRpc = (method: CreateRpcParams, config?: CreateRpcCallConfig) => NewebRrpc;

export type ResourceParams = Omit<ResourceConfiguration, "tools">;

export type GetResource = (resource: ResourceConfiguration) => NewebResource;

export type FristParamsFrom<T> = Parameters<
  Extract<T, (param: any) => any>
>[0];

export type SecondParamsFrom<T> = Parameters<
  Extract<T, (name: "", param: any) => any>
>[1];

export type InjectTypes =
  | "app"
  | "logger"
  | "tool"
  | "scene"
  | "entity"
  | "meta"
  | "config"
  | "libraries"
  | "componentDef";

export type InjectResult<T extends InjectTypes> = T extends "app"
  ? NewebApp
  : T extends "logger"
  ? Logger
  : T extends "tool"
  ? NewebTool | undefined
  : T extends "scene"
  ? NewebScene
  : T extends "entity"
  ? NewebEntity
  : T extends "meta"
  ? NewebComponentMeta
  : T extends "config"
  ? NewebConfig
  : T extends "componentDef"
  ? NewebComponentDef
  : T extends "libraries"
  ? NewebLibraryObject
  : never;

export type Inject = <T extends InjectTypes>(type: T) => InjectResult<T>;