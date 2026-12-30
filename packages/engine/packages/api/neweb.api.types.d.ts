import type {
  NewebUiComponentRef,
  Runtime,
  VersionDef,
  ScopeDef,
  NamespaceDef,
  ComponentType,
  UUIDDef,
  ComponentSelectorString,
  ComponentSelectorChildren,
  UiComponentFrameworks,
  NewebTools,
  NewebResourceTools,
  NewebMethodTools,
  NewebUiComponentProps,
  InjectTypes,
  CreateInput,
  CreateEvent,
  Inject,
  CreateSignal,
  CreateRpc,
  CreatePath,
  GetResource,
  FindComponent,
  RemoteConnection,
  SceneConfigParent,
  SpecDef,
  ComponentSelectorMain
} from "./api.d.ts";

export type NewebVersion = VersionDef;
export type NewebUid = string | number | UUIDDef;

export type MethodSelector = `${ComponentSelectorMain}@${string}`;

export interface CreateRpcMethodBuilder {
  method: string;
  component: string;
  namespace?: NamespaceDef;
}

export type CreateRpcParams = MethodSelector | CreateRpcMethodBuilder;

export type MethodUUID = `${UUIDDef}##${MethodSelector}`;
export interface SerializedComponent {
  name: string;
  selector: ComponentSelectorString;
  children?: ComponentSelectorChildren[];
}

export type ComponentMetaRefParams = {
  uid?: number | string;
  group?: string;
};

export type CreateResourceFunction = (resource: ResourceConfiguration) => void;

export interface SerializedMethod {
  name: string;
  selector: MethodSelector;
  component: ComponentSelectorMain;
  params?: SpecDef;
  returnType?: SpecDef;
  tools?: NewebMethodTools;
}


export type NewebStringLibrary = {
  url: string;
  name: string;
  namespace: NamespaceDef;
  runtime?: Runtime;
  base?: string;
  description?: string;
  options?: ImportCallOptions;
}

export type NewebUrlLibrary = {
  url: URL;
  runtime: Runtime;
  name: string;
  namespace: NamespaceDef;
  description?: string;
  options?: ImportCallOptions;
}

export type NewebLibrary = NewebStringLibrary | NewebUrlLibrary;

export type LibraryString =
  | `${NamespaceDef["name"]}.${string}`
  | `${NamespaceDef["name"]}.${string}@${NamespaceDef["version"]}`
  | `${NamespaceDef["package"]}.${NamespaceDef["name"]}.${string}`
  | `${NamespaceDef["package"]}.${NamespaceDef["name"]}.${string}@${NamespaceDef["version"]}`;

export type CreateLibraryBuilder = {
  type?: ComponentType
  name: string;
  namespace: {
    name: NamespaceDef["name"];
    package?: NamespaceDef["package"];
    version?: NamespaceDef["version"];
  };
};

export type CreateLibraryFunction = LibraryString | CreateLibraryBuilder;

export type CreateLibraryParams = CreateLibraryFunction;

export type ComponentUUID = `${UUIDDef}##${ComponentSelectorString}`;

export type LibraryName = LibraryString;

export type IObservable<T = void> = {
  data: T;
  addListener(listener: (data: T) => void): void;
  removeListener(listener: (data: T) => void): void;
  emit(data: T): void;
};

export type UIContainerOrientation = "vertical" | "horizontal";
export type UIContainerSize = "small" | "medium" | "large";
export type UIContainerScrollable = "auto" | "scroll" | "hidden" | "stretch" | "clip";
export type UIContainerAlignment = "start" | "center" | "end";

export interface UIComponentProps {
  orientation?: UIContainerOrientation;
  size?: UIContainerSize;
  scrollable?: UIContainerScrollable;
  alignment?: UIContainerAlignment;
  isActive?: boolean;
  isFocused?: boolean;
  isInViewport?: boolean;
}

export type SignalType = null | undefined | void;
export type UiComponentUid = string | number | UUIDDef;

export type UiComponentRef<T = unknown> = {
  uid?: UiComponentUid;
  ref: T | undefined;
};

export type NewebUiComponentFunction<P extends UIComponentProps = UIComponentProps, T = unknown> = (props: P) => T;
export interface NewebUiComponentManager<P extends UIComponentProps = UIComponentProps, T = unknown> {
  createFn: NewebUiComponentFunction<P, T>;
  create(props: P): UiComponentRef<T>;
  update(props: P): void;
}

export type NewebUiComponentRenderer<T = unknown> =
  (component: UiComponentRef<T>, props?: UIComponentProps)
    => UiComponentRef<T>;

export type NewebUiComponentCreatorApi<T = unknown> =
  (componentFunction: NewebUiComponentFunction<UIComponentProps, T>, props?: UIComponentProps) => UiComponentRef<T>;

export type NewebUiComponentManagerFrameworks = Exclude<UiComponentFrameworks, "custom"> | "default";
export type NewebUiComponentManagerFramework<T = unknown> = {
  runtime?: Runtime;
  framework: NewebUiComponentManagerFrameworks;
  render: NewebUiComponentRenderer<T>;
  create: NewebUiComponentCreatorApi<T>;
  onMount?: (component: NewebUiComponentRef, props: NewebUiComponentProps, ref: UiComponentRef<T>) => T | Promise<T>;
  onUnmount?: (component: NewebUiComponentRef, ref: UiComponentRef<T>) => void | Promise<void>;
  onUpdate?: (component: NewebUiComponentRef, props: NewebUiComponentProps, ref: UiComponentRef<T>) => void | Promise<void>;
  swap?: (refOne: UiComponentRef<T>, refTwo: UiComponentRef<T>) => void | Promise<void>;
  swapComponent?: (refOne: { component: NewebUiComponentRef, ref: UiComponentRef<T> }, refTwo: { component: NewebUiComponentRef, ref: UiComponentRef<T> }) => void | Promise<void>;
  transform?: {
    to: (ref: UiComponentRef<T>, to: NewebUiComponentManager) => UiComponentRef<T> | Promise<UiComponentRef<T>>;
    from: (ref: UiComponentRef<T>, from: NewebUiComponentManager) => UiComponentRef<T> | Promise<UiComponentRef<T>>;
  }
  hide?: (ref: UiComponentRef<T>) => void | Promise<void>;
  onVisibleChange?: (ref: UiComponentRef<T>, isVisible: boolean) => void | Promise<void>;
}

export interface CreateRpcCallConfig {
  local?: boolean;
  typesafe?: boolean;
  engineId?: string | UUIDDef;
  tools?: {
    typesafe?: boolean;
  }
}

export type NamespaceBuilder = string | {
  name: string;
  namespace?: NamespaceDef;
};


export type FunctionComponent = () => unknown;
export type LazyFunction = () => void | Promise<void>;
export type LazyImport = <T>(library: NewebLibrary) => T;
export interface NewebComponentMetaInfo {
  type: ComponentType;
  autoCalculatedType?: Exclude<ComponentType, "auto">;
  componentType?: "Class" | "function" | "AsyncFunction";
  injects?: {
    [key in InjectTypes]?: boolean;
  };
  uses?: {
    tools?: boolean;
    inputs?: boolean;
    events?: boolean;
    signals?: boolean;
    getResource?: boolean;
    getComponent?: boolean;
    getUiComponent?: boolean;
    getPath?: boolean;
  };
}

export interface ChildComponentConfiguration {
  name: string;
  groups?: string[];
  runtime?: Runtime;
  info?: NewebComponentMetaInfo;
  tools?: NewebTools;
}

export interface ComponentConfiguration {
  name: string;
  namespace?: NamespaceDef;
  groups?: string[];
  runtime?: Runtime;
  info?: NewebComponentMetaInfo;
  tools?: NewebTools;
}

export type LowercaseString = Lowercase<string>;
export type ResourceExtensions = `${LowercaseString}.res.json`;

export interface ResourceConfiguration {
  name: LowercaseString;
  extensions?: ResourceExtensions;
  id?: string | number | UUIDDef;
  groups?: string[];
  namespace?: NamespaceDef;
  runtime?: Runtime;
  scope?: ScopeDef;
  tools: NewebResourceTools;
}

export type MethodScope = "host" | "client" | "thread" | "both";

export interface MethodConfiguration {
  name: string;
  scope?: MethodScope;
  runtime?: Runtime;
  tools?: NewebMethodTools;
}

export interface Hooks {
  onInit?(): void;
  onReady?(): void;
  onDestroy?(): void;
}

export interface LazyHooks {
  onInit(callback: LazyFunction): void;
  onReady(callback: LazyFunction): void;
  onDestroy(callback: LazyFunction): void;
}

export interface ConnectionApi {
  lazyHooks?: LazyHooks;
  inject: Inject;
  createInput: CreateInput;
  createEvent: CreateEvent;
  createSignal: CreateSignal;
  createRpc: CreateRpc;
  createPath: CreatePath;
  getResource: GetResource;
  getComponent: FindComponent;
}

export type Class<T = unknown> = new (...args: unknown[]) => T;

export type LazyCallbacksMapType = Map<
  string,
  Map<"onInit" | "onReady" | "onDestroy", LazyFunction>
>;
export type HookTypes = "onInit" | "onReady" | "onDestroy";

export type NewebLibraryResult = { config: NewebLibrary; library: unknown };
export type LazyResult<T> = { result: T | undefined };

export type NewebComponent = Class | FunctionComponent | PromiseLike<FunctionComponent>;
export type ComponentMapType = Map<string, NewebComponent>;

export type RpcMethodFn<T = unknown> = (params?: T | undefined) => unknown;

export interface RpcMethod {
  name: string;
  fn: RpcMethodFn;
  config: MethodConfiguration;
}

export type LibraryMapType = Map<NewebLibrary, NewebLibraryResult>;

export interface LibraryApi {
  url: () => string;
  libraries: LibraryMapType;
}

export type ResourceSetType = Set<ResourceConfiguration>;
export interface ResourceApi {
  url: () => string;
  resources: ResourceSetType;
}

export interface ComponentApi {
  url: () => string;
  version: () => VersionDef;
  disconnect: () => void;
  isConnected: () => boolean;
  reset: () => void;
  connect(connection: ConnectionApi): void;
  mainComponent: {
    component: NewebComponent,
    config: ComponentConfiguration
  };
  methods: Set<RpcMethod>;
  configs: Map<string, ChildComponentConfiguration>;
  childComponents: ComponentMapType;
  libraries: LibraryMapType;
  resources: ResourceSetType;
  runtime: Runtime | undefined;
}



export type ComponentInstance = {
  onInit?: () => void | PromiseLike<unknown>;
  onReady?: () => void | PromiseLike<unknown>;
  onDestroy?: () => void | PromiseLike<unknown>;
};

export type ResourceInfo = {
  type: "resource";
  id: number;
  data: unknown;
  url: string;
};

export interface SerializedComponentInfo {
  url: string;
  version: VersionDef;
  name: string;
  componentType: "Class" | "function" | "AsyncFunction";
  namespace?: NamespaceDef;
  config?: ComponentConfiguration;
  runtime: Runtime | undefined;
}

export interface MainComponentInfo extends ComponentInfo {
  methods: Map<string, RpcMethod>;
  resources: ResourceSetType;
}

export interface ComponentInfo extends SerializedComponentInfo {
  get url(): string;
  get objectName(): string;
  componentConstructor: NewebComponent;
  id: number;
}

export interface NewebOptions {
  threadName?: string;
  worker?: {
    threadId: UUIDDef;
    remote?: RemoteConnection;
    threadManagerId: UUIDDef;
    clientId: UUIDDef;
  };
  sceneConfig?: SceneConfigParent;
}
