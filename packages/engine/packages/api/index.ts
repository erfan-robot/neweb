import type {
  ComponentApi,
  ComponentConfiguration,
  ConnectionApi,
  CreateInput,
  CreateEvent,
  CreatePath,
  FindComponent,
  Inject,
  LazyFunction,
  MethodConfiguration,
  RpcMethod,
  CreateRpc,
  RpcMethodFn,
  NewebLibrary,
  NewebLibraryResult,
  NewebComponent,
  NewebVersion,
  ResourceConfiguration,
  ResourceApi,
  ResourceSetType,
  GetResource,
  CreateSignal,
  ChildComponentConfiguration,
  LibraryApi
} from "./api.d.ts";
export type * from "./api.d.ts";

const VERSION: NewebVersion = "1.0.0";

let childComponents = new Map<
  string,
  NewebComponent
>();
let childComponentConfigs = new Map<string, ChildComponentConfiguration>();
const defaultFunction = (name: string): unknown => {
  console.error(`running functions without connection: ${name}`);
  return undefined;
}
export let inject: Inject = (() => defaultFunction("inject")) as Inject;
export let input: CreateInput = (() => defaultFunction("input")) as CreateInput;
export let event: CreateEvent = (() => defaultFunction("event")) as CreateEvent;
export let signal: CreateSignal = (() => defaultFunction("signal")) as CreateSignal;
export let createPath: CreatePath = (() => defaultFunction("path")) as CreatePath;
export let rpc: CreateRpc = (() => defaultFunction("rpc")) as CreateRpc;
export let findComponent: FindComponent = (() => defaultFunction("findComponent")) as FindComponent;
export let getResource: GetResource = (() => defaultFunction("getResource")) as GetResource;

export let onInit = (callback: LazyFunction) => callback.name as unknown as void;
export let onReady = (callback: LazyFunction) => callback.name as unknown as void;
export let onDestroy = (callback: LazyFunction) => callback.name as unknown as void;

let isConnected = false;

function connect(
  {
    createInput,
    createEvent,
    createSignal,
    createRpc,
    createPath: createPathImpl,
    getComponent: getComponentImpl,
    getResource: getResourceImpl,
    inject: injectImpl,
    lazyHooks
  }: ConnectionApi,
) {
  isConnected = true;
  if (lazyHooks) {
    onInit = lazyHooks.onInit.bind(lazyHooks);
    onReady = lazyHooks.onReady.bind(lazyHooks);
    onDestroy = lazyHooks.onDestroy.bind(lazyHooks);
  }
  input = createInput;
  event = createEvent;
  signal = createSignal;
  inject = injectImpl;
  rpc = createRpc;
  findComponent = getComponentImpl;
  createPath = createPathImpl;
  getResource = getResourceImpl;
}

function disconnect() {
  isConnected = false;
  inject = (() => defaultFunction("inject")) as Inject;
  input = (() => defaultFunction("input")) as CreateInput;
  event = (() => defaultFunction("createEvent")) as CreateEvent;
  signal = (() => defaultFunction("createSignal")) as CreateSignal;
  createPath = (() => defaultFunction("createPath")) as CreatePath;
  findComponent = (() => defaultFunction("findComponent")) as FindComponent;
  rpc = (() => defaultFunction("rpc")) as CreateRpc;
  getResource = (() => defaultFunction("getResource")) as GetResource;
  onInit = () => {};onReady = () => {};onDestroy = () => {};
}

let rpcMethods = new Set<RpcMethod>();

export function registerMethod(
  fn: RpcMethodFn,
  config: MethodConfiguration,
) {
  rpcMethods.add({
    name: config.name,
    fn,
    config,
  });
}

/** Register a typed RPC handler only with an explicit runtime input guard. */
export function registerTypedMethod<T>(
  fn: (params: T) => unknown,
  config: MethodConfiguration,
  accepts: (value: unknown) => value is T,
) {
  registerMethod(value => {
    if (!accepts(value)) throw new TypeError(`Invalid RPC parameters for ${config.name}`);
    return fn(value);
  }, config);
}

const libs: Map<NewebLibrary, NewebLibraryResult> = new Map();

export function CreateLibrary(config: NewebLibrary, library: unknown): LibraryApi {
  libs.set(config, {
    config,
    library
  });
  return {
    url: () => import.meta.url,
    libraries: libs
  };
}

const resources: ResourceSetType = new Set<ResourceConfiguration>();

export function CreateResource(config: ResourceConfiguration): ResourceApi {
  resources.add(config);
  return {
    url: () => import.meta.url,
    resources
  };
}

export function ChildComponent(
  component: NewebComponent,
  config: ChildComponentConfiguration
): void {
  childComponents.set(config.name, component);
  childComponentConfigs.set(config.name, config);
}

export function Component(
  component: NewebComponent,
  config: ComponentConfiguration,
): ComponentApi {
  const methods = rpcMethods;
  rpcMethods = new Set();
  return {
    url: () => import.meta.url,
    version: () => VERSION,
    disconnect: disconnect,
    isConnected: () => isConnected,
    reset: () => {
      childComponentConfigs = new Map();
      childComponents = new Map();
    },
    connect: connect,
    mainComponent: {
      component,
      config: config
    },
    methods,
    configs: childComponentConfigs,
    childComponents,
    libraries: libs,
    resources,
    runtime: config.runtime
  };
}
