import type {
  ComponentSelectorString,
  MethodSelector,
  SceneConfig,
  SceneConfigParent,
  SerializedMethod,
  SerializedComponentInfo,
  UUIDDef
} from "./../index.d.ts";

export type NewebEventSync = string | number | UUIDDef;

export type NewebEventActionType = "createNeweb" | "createThreadManager" | "destroyThread" | "destroyAll" | "createThread" | "loadSceneFromUrl" | "updateRemote" | "callMethod" | "workerStopped" | "result";

export type RemoteMethodItem = { [method: MethodSelector]: SerializedMethod };
export type RemoteComponentItem = { [component: ComponentSelectorString]: SerializedComponentInfo };

export type RemoteConnection = {
  methods: {
    [engineId: UUIDDef]: RemoteMethodItem;
  }
  components: {
    [engineId: UUIDDef]: RemoteComponentItem;
  }
};

export interface NewebAction {
  action: NewebEventActionType;
}

export interface CreateNeweb extends NewebAction {
  action: "createNeweb";
  newebUrl: string;
  threadManagerId: UUIDDef;
  threadName: string;
  threadId: UUIDDef;
  remote?: RemoteConnection;
  newebId: UUIDDef;
  config?: SceneConfigParent;
};

export interface CreateThreadManagerAction extends NewebAction {
  action: "createThreadManager";
  newebUrl: string;
  newebId: UUIDDef;
  newebFactoryUrl: string;
  threadManagerId: UUIDDef;
  remote?: RemoteConnection;
  config?: SceneConfigParent;
  validatorUrl?: string;
};

export interface DestroyThreadAction extends NewebAction {
  action: "destroyThread";
  thread: string;
};

export interface DestroyAllAction extends NewebAction {
  action: "destroyAll";
};

export interface CreateThreadAction extends NewebAction {
  action: "createThread";
  thread: string;
  threadId: UUIDDef;
};

export interface LoadSceneFromUrlAction extends NewebAction {
  action: "loadSceneFromUrl";
  sceneUrl: string;
};

export interface UpdateRemoteAction extends NewebAction {
  action: "updateRemote";
  remote: RemoteConnection;
};

export interface CallMethodAction extends NewebAction {
  action: "callMethod";
  method: MethodSelector;
  params?: unknown;
};

/** A stop directly observed by the owner of the native Worker. */
export interface WorkerStopEvent {
  readonly threadId: UUIDDef;
  readonly threadName: string;
  readonly reason: "error" | "messageerror" | "requested";
  readonly detail?: string;
}

export interface WorkerStoppedAction extends NewebAction {
  action: "workerStopped";
  stop: WorkerStopEvent;
}

export type NewebEventResultAction = Exclude<NewebEventActionType, "result" | "workerStopped">;

export interface NewebEventResult extends NewebAction {
  action: "result";
  resultAction: NewebEventResultAction;
  data: unknown;
  errors?: string[];
};

export type NewebEventAction =
  CreateNeweb
  | CreateThreadManagerAction
  | DestroyThreadAction
  | DestroyAllAction
  | CreateThreadAction
  | LoadSceneFromUrlAction
  | UpdateRemoteAction
  | CallMethodAction
  | WorkerStoppedAction
  | NewebEventResult;

export type WorkerEventMap = {
  [A in NewebEventActionType]: Extract<NewebEventAction, { action: A }>;
};

export type CreateNewebEvent<T extends NewebEventActionType> = {
  from: UUIDDef;
  to: string | UUIDDef;
  sync?: NewebEventSync;
  command: {
    action: T;
  };
};

export type CreateNewebResult<T extends NewebEventResultAction, D = unknown> = {
  from: UUIDDef;
  to: string | UUIDDef;
  clientId?: UUIDDef;
  sync: NewebEventSync;
  command: {
    action: "result";
    resultAction: T;
    data: D;
    errors?: string[];
  };
};

export type NewebMessage<A extends NewebEventActionType> = {
  from: UUIDDef;
  to: string | UUIDDef;
  sync?: NewebEventSync;
  clientId?: UUIDDef;
  command: WorkerEventMap[A];
};

export type ThreadEvent = MessageEvent<NewebMessage<NewebEventActionType>>;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
export function isEngineId(value: unknown): value is UUIDDef {
  return typeof value === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
}
export function isSync(value: unknown): value is NewebEventSync {
  return typeof value === "string" || (typeof value === "number" && Number.isFinite(value));
}
export function isMethodSelector(value: unknown): value is MethodSelector {
  return typeof value === "string" && /^.+::default@.+$/.test(value);
}
export function isRpcCallMessage(value: unknown): value is NewebMessage<"callMethod"> & { sync: NewebEventSync } {
  return isRecord(value) && isEngineId(value.from) && typeof value.to === "string" && isSync(value.sync) &&
    isRecord(value.command) && value.command.action === "callMethod" && isMethodSelector(value.command.method);
}
export function isRpcResultMessage(value: unknown): value is NewebMessage<"result"> & { sync: NewebEventSync } {
  return isRecord(value) && isEngineId(value.from) && typeof value.to === "string" && isSync(value.sync) &&
    isRecord(value.command) && value.command.action === "result" && value.command.resultAction === "callMethod" &&
    (value.command.errors === undefined || (Array.isArray(value.command.errors) && value.command.errors.every(x=>typeof x === "string")));
}
export function isHostMethodResponse(value: unknown): value is {engineId: UUIDDef, methods: RemoteConnection["methods"]} {
  if (!isRecord(value) || !isEngineId(value.engineId) || !isRecord(value.methods)) return false;
  return Object.entries(value.methods).every(([engine,items])=>isEngineId(engine) && isRecord(items) &&
    Object.entries(items).every(([selector,item])=>isMethodSelector(selector) && isRecord(item) &&
      item.selector === selector && typeof item.name === "string" && typeof item.component === "string" &&
      selector.startsWith(item.component+"@") &&
      (item.params === undefined || isRecord(item.params) && item.params.$schema === "http://json-schema.org/draft-07/schema") &&
      (item.returnType === undefined || isRecord(item.returnType) && item.returnType.$schema === "http://json-schema.org/draft-07/schema") &&
      (item.tools === undefined || isRecord(item.tools) && item.tools.version === "1.0.0")));
}
