import type {
  Command,
  ConnectionDef,
  EntityDef,
  InputDef,
  PathDef,
  PathTypes,
  Runtime,
  ScopeDef,
  SpecDef,
  ThreadConfig,
  ResourceData,
  VersionDef,
  NamespaceDef,
  ResourceDataDefInline,
  ResourceDataDefinitionUrl,
  ResourceDataSchemaUrl,
  ResourceDataDataUrl,
  SignalDef,
  HostConnectionGuard,
  EventDef,
  UUIDDef,
  UiComponentFrameworksOptions,
} from "./index.d.ts";

export type LogLevel = "debug" | "log" | "warn" | "error" | "silent";

export interface LoggerOptions {
  withStack?: boolean;
  allowLevelSwitch?: boolean;
  level?: LogLevel;
  prefix?: string;
}

export type SceneType = "parent" | "child" | "connections" | "root" | "worker" | PathTypes;
export interface SceneConfigBase {
  runtime?: Runtime;
  thread?: ThreadConfig;
  isHost?: boolean;
  hostConfig?: {
    guards?: HostConnectionGuard[];
  }
  clientConfig?: {
    host?: { url?: string, wsUrl?: string };
    uuid?: UUIDDef;
    engineId?: UUIDDef;
  };
  intercepters?: string[];
  fileExtensions?: {
    extension?: string;
    modify?: {
      pre?: string;
      post?: string;
      replace?: string | [string, string];
    }
  };
  allowTools?: boolean;
  logger?: LoggerOptions;
  singleThread?: boolean;
  requestTimeoutMs?: number;
  maxEntitySize?: number;
  minified?: boolean;
  spec?: SpecDef;
  mode?: ModeTypes;
  typesafe?: boolean;
}

export interface SceneConfigParent extends SceneConfigBase {
  childScenes?: SceneDef[];
}

export interface SceneConfigChildThread extends Exclude<ThreadConfig, "options"> {
}

export interface SceneConfigChild {
  thread?: SceneConfigChildThread;
}

export interface SceneConfigUiComponent {
  framework?: UiComponentFrameworksOptions;
}

export type SceneConfig = SceneConfigParent | SceneConfigChild | SceneConfigUiComponent;

export type BaseType = {
  [key in PathTypes]?: string;
};

export type ModeTypes = "prod" | "dev" | "dev-local" | "dev-remote" | "test" | "staging" | "local" | "maintained";

export type SceneScope = Exclude<ScopeDef, "entity">;

export interface SceneConnectionDef extends ConnectionDef {
  scope: SceneScope;
}

export interface SceneSignalDef extends SignalDef {
  scope?: SceneScope;
}

export interface SceneEventDef extends EventDef {
  scope?: SceneScope;
}

export interface SceneInputDef extends InputDef {
  scope?: SceneScope;
}

export interface SceneResourceDataDefInline extends ResourceDataDefInline {
  scope?: SceneScope;
}

export interface SceneResourceDataDefinitionUrl extends ResourceDataDefinitionUrl {
  scope?: SceneScope;
}
export interface SceneResourceDataSpecUrl extends ResourceDataSchemaUrl {
  scope?: SceneScope;
}
export interface SceneResourceDataDataUrl extends ResourceDataDataUrl {
  scope?: SceneScope;
}

export type SceneResourceDef = SceneResourceDataDefInline | SceneResourceDataDefinitionUrl | SceneResourceDataSpecUrl | SceneResourceDataDataUrl;

export interface SceneBaseDef {
  version: VersionDef;
  name: string;
  type: SceneType;
  namespace?: NamespaceDef;
}

export interface SceneDefParent extends SceneBaseDef {
  type: "parent";
  config?: SceneConfigParent;
  entities?: EntityDef[];
  paths?: PathDef[];
  inputs?: SceneInputDef[];
  events?: SceneEventDef[];
  signals?: SceneSignalDef[];
  resources?: SceneResourceDef[];
  base?: BaseType;
  commands?: {
    [key in Command]?: ResourceData[];
  };
}
export interface SceneDefChild extends SceneBaseDef {
  type: "child";
  entities?: EntityDef[];
  paths?: PathDef[];
  inputs?: SceneInputDef[];
  events?: SceneEventDef[];
  signals?: SceneSignalDef[];
  resources?: SceneResourceDef[];
  base?: BaseType;
  commands?: {
    [key in Command]?: ResourceData[];
  };
  config?: SceneConfigChild;
}

export interface SceneDefConnection extends SceneBaseDef {
  type: "connections";
  connections?: SceneConnectionDef[];
}

export interface SceneDefUiComponent extends SceneBaseDef {
  type: "uiComponent";
  config?: SceneConfigUiComponent;
}
export interface SceneDefRoot extends SceneBaseDef {
  type: "root";
  commands?: {
    [key in Command]?: ResourceData[];
  };
}

export type SceneDef = SceneDefParent | SceneDefChild | SceneDefConnection | SceneDefUiComponent | SceneDefRoot;