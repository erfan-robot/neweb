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

export type NewebEventActionType = "createNeweb" | "createThreadManager" | "destroyThread" | "destroyAll" | "createThread" | "loadSceneFromUrl" | "updateRemote" | "callMethod" | "result";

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
  config?: SceneConfig;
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

export type NewebEventResultAction = Exclude<NewebEventActionType, "result">;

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
