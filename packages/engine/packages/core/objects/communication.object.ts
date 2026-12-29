import type {
  NewebContextManager,
  Logger,
  NewebApp,
  NewebObject,
  NewebWorkerConnection,
  NewebMessage,
  NewebConfig,
  NewebWorkerFactory,
  WorkerEventMap,
  UUIDDef,
  NewebEventSync,
  SceneDef,
  NewebRpcFactory,
  MethodSelector,
  NewebSceneFactory,
  NewebPath,
  ThreadEvent,
  NewebPathFactory,
  RemoteConnection,
  NewebEventActionType,
  CreateNewebResult,
  NewebEventResultAction,
  SerializedMethod,
  NewebServerClientCommunication,
  SceneConfigParent,
  SceneDefParent,
  SerializedComponentInfo,
} from "./../index.d.ts";
import { NewebCommunicationResult } from "./../index.ts";

export class NewebCommunication implements NewebObject {
  public static objectName: string = "NewebCommunication";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebCommunication.objectName;
  }

  get hostMethods() {
    return this.rpcFactory.hostMethods;
  }

  get remoteMethods() {
    return this.rpcFactory.remoteMethods;
  }

  public readonly resultFactory = (sync: NewebEventSync): NewebCommunicationResult => {
    return new NewebCommunicationResult(sync);
  }

  get httpConnection() {
    return this.serverClientCommunication.httpConnection;
  }

  get websocketConnection() {
    return this.serverClientCommunication.websocketConnection;
  }

  public httpEmitter: (request: Request) => Promise<Response>;
  public addWebSocket: (websocket: WebSocket, engineId: UUIDDef) => void;

  public connected: boolean = false;
  public isWorker: boolean;
  public engineId: UUIDDef;
  public threadName: string;
  public workerConnection: NewebWorkerConnection | undefined;
  public serverClientCommunication: NewebServerClientCommunication;
  public sceneFactory: NewebSceneFactory;
  public pathFactory: NewebPathFactory;
  public threadManagerId: UUIDDef;
  public app: NewebApp;

  public readonly results: Map<string | number | UUIDDef, NewebCommunicationResult> = new Map();
  public readonly threads: Set<string | UUIDDef> = new Set();
  public readonly id: number = 0;

  private connection: NewebWorkerConnection;
  private singleThreaded: boolean;
  private mode: SceneConfigParent["mode"] = "prod";
  private config: NewebConfig | undefined;
  private hostMethodsEmitted = false;
  private registeredHostMethods: Set<MethodSelector> = new Set();
  private unregisteredMethodItems: Set<SerializedMethod> = new Set();

  private readonly knownThreads: Map<string, UUIDDef> = new Map();
  private readonly threadScenes: Map<string, SceneDef> = new Map();
  private readonly contextManager: NewebContextManager;
  private readonly logger: Logger;

  private readonly workerFactory: NewebWorkerFactory;
  private readonly rpcFactory: NewebRpcFactory;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    workerFactory: NewebWorkerFactory,
    rpcFactory: NewebRpcFactory,
    config: NewebConfig,
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.workerFactory = workerFactory;
    this.rpcFactory = rpcFactory;
    this.engineId = this.contextManager.engineId;
    this.threadName = this.contextManager.threadName;
    this.app = this.contextManager.app;
    this.isWorker = this.contextManager.isWorker;
    this.logger = this.contextManager.getLogger(this);
    this.connection = this.workerFactory.workerConnection;
    this.threadManagerId = config.options?.worker?.threadManagerId ?? this.contextManager.generateRandomId("uuid");
  }

  public updateConfig(config: NewebConfig) {
    if (this.isWorker) {
      if (!config.isHost && config.options?.worker) {
        this.serverClientCommunication.clientId = config.options.worker.clientId;
      }
      return;
    }
    if (!config) return;
    this.config = config;
    this.mode = config.mode;
    if (config.engineId) {
      this.engineId = config.engineId;
      this.rpcFactory.engineId = this.engineId;
      this.serverClientCommunication.engineId = this.engineId;
    }
    this.singleThreaded = config.singleThreaded;
    this.serverClientCommunication.hostUrl = config.hostUrl;
    this.serverClientCommunication.hostWsUrl = config.hostWsUrl;
    if (this.mode === "prod" || this.mode === "staging") {
      this.serverClientCommunication.guardActive = true;
    }
    if (config.isHost && !this.serverClientCommunication.isHost) {
      this.serverClientCommunication.mode = "host";
    }
    if (!config.isHost) {
      this.serverClientCommunication.mode = "client";
    }
  }

  public emitThreadMessage<T extends NewebEventActionType>(event: ThreadEvent): void {
    this.emit(event.data as NewebMessage<T>);
  }

  public updateHostMethods(): void {
    let needToEmit = false
    let remoteMethodMap: RemoteConnection["methods"] = this.createUpdateMethodsMap();

    needToEmit = !!remoteMethodMap;
    if (!needToEmit) return;
    needToEmit = !this.isWorker && !this.singleThreaded && this.workerFactory.hasWorker && !!this.threadManagerId;
    if (!needToEmit) {
      return;
    }

    let methods = { ...this.rpcFactory.remoteMethods };
    methods[this.engineId] = this.rpcFactory.hostMethods;
    this.hostMethodsEmitted = true;

    const result = this.emit<"updateRemote">({
      from: this.engineId,
      to: this.threadManagerId,
      command: {
        action: "updateRemote",
        remote: {
          methods: remoteMethodMap,
          components: {}
        }
      }
    });
    result.onComplete().then(() => {
      this.unregisteredMethodItems.clear();
    });
  }

  public emit<T extends NewebEventActionType>(message: NewebMessage<T>): NewebCommunicationResult | undefined {
    this.logger.debug(`Emitting message`, message);
    let sync = message.sync;
    if (!sync) {
      message.sync = this.contextManager.generateRandomId("uuid");
      sync = message.sync;
    }
    let result = this.results.get(sync);
    if (result && result.stage === "processing") {
      return result;
    }
    if (!result) {
      result = this.resultFactory(message.sync);
      if (message.command.action !== "result") {
        result.resultAction = message.command.action;
      }
    }
    this.results.set(sync, result);
    this.router(message);
    return result;
  }


  public router<T extends NewebEventActionType>(message: NewebMessage<T>) {
    const to = message.to;
    if (to === this.threadName || to === this.engineId) {
      this.logger.debug(`Routing message to self ${this.engineId}`, message);
      return this.onMessage(message);
    }
    if (this.threads.has(to)) {
      this.logger.debug(`Routing message to thread`, message);
      if (this.singleThreaded) {
        return this.onMessage(message);
      }
      return this.connection.dispatchEvent(message);
    }
    const result = this.serverClientCommunication.router(message);
    if (result) return;
    this.logger.warn(`No thread found for message`, message);
    if (this.results.has(message.sync)) {
      const result = this.results.get(message.sync);
      if (result) {
        result.errors = result.errors ? [...result.errors, "thread not found"] : ["thread not found"];
        result.stage = "failed";
      }
      this.results.delete(message.sync);
    }
  }

  public async loadSceneInThread(path: NewebPath, sceneDef: SceneDef) {
    const threadName = (sceneDef as SceneDefParent).config?.thread?.name;
    if (!threadName) return;
    if (threadName !== this.threadName) {
      if (this.singleThreaded || this.isWorker) {
        this.loadSingleThreaded(path, sceneDef, threadName);
      } else {
        await this.loadMultiThreaded(path, threadName);
      }
    }
  }

  private createUpdateMethodsMap(): RemoteConnection["methods"] | undefined {
    let remoteMethodMap: RemoteConnection["methods"] = {};
    remoteMethodMap[this.engineId] = {};
    for (const [method, methodMeta] of Object.entries(this.rpcFactory.hostMethods)) {
      if (this.registeredHostMethods.has(method as MethodSelector)) continue;
      this.unregisteredMethodItems.add(methodMeta as SerializedMethod);
      remoteMethodMap[this.engineId][method] = methodMeta;
    }
    return this.unregisteredMethodItems.size > 0 ? remoteMethodMap : undefined;
  }

  private onUpdateRemote(message: NewebMessage<"updateRemote">) {
    this.logger.debug("onUpdateRemote", message);
    /* for (const [engineId, methodMeta] of Object.entries(methods)) {
      if (engineId === this.engineId) continue;
      //this.rpcFactory.registerRemoteMethod(engineId, methodMeta);
    } */
  }

  private loadSingleThreaded(path: NewebPath, sceneDef: SceneDef, threadName: string) {
    if (this.threadScenes.has(threadName)) return;
    this.threadScenes.set(threadName, sceneDef);
    this.sceneFactory.buildSceneDef(path, sceneDef, true);
  }

  private async loadMultiThreaded(path: NewebPath, threadName: string) {
    let threadId = this.knownThreads.get(threadName);
    let createThread: UUIDDef | undefined;
    if (!threadId) {
      threadId = this.contextManager.generateRandomId("uuid");
      createThread = threadId;
      this.knownThreads.set(threadName, threadId);
      this.threads.add(threadId);
    }
    if (!this.workerFactory.hasWorker) {
      await this.buildThreadManager(this.threadManagerId);
    }
    let result: NewebCommunicationResult;
    if (createThread) {
      result = this.emit<"createThread">({
        from: this.engineId,
        to: this.threadManagerId,
        command: {
          action: "createThread",
          threadId: createThread,
          thread: threadName,
        },
      });
    }
    if (result) {
      await result.onComplete();
    }
    result = this.emit<"loadSceneFromUrl">({
      from: this.engineId,
      to: threadId,
      command: {
        action: "loadSceneFromUrl",
        sceneUrl: path.resourceUrl.href
      }
    });
    await result.onComplete();
    if (result.state === "failed") {
      this.logger.warn("Scene loaded failed", result.errors);
    } else {
      this.logger.debug("Scene loaded successfully", result.data);
    }
  }

  private async buildThreadManager(threadEngineId: UUIDDef): Promise<NewebWorkerConnection | undefined> {
    this.connection = await this.workerFactory.build();
    let methods = this.createUpdateMethodsMap() ?? {};
    if (!this.hostMethodsEmitted) {
      methods = { ...methods, ...this.rpcFactory.methodsFromHost };
      this.hostMethodsEmitted = true;
    }
    const event: NewebMessage<"createThreadManager"> = {
      from: this.contextManager.engineId,
      to: this.workerFactory.threadManagerName,
      command: {
        action: "createThreadManager",
        newebFactoryUrl: this.contextManager.newebFactory.url,
        newebUrl: this.contextManager.engineUrl,
        newebId: this.engineId,
        threadManagerId: threadEngineId,
        remote: {
          methods,
          components: {},
        },
        config: this.config.config,
      },
    };
    this.unregisteredMethodItems.clear();
    this.threads.add(threadEngineId);
    this.threads.add(this.workerFactory.threadManagerName);
    let result = this.emit(event);
    await result.onComplete();
    this.logger.debug("ThreadManager Worker created", result);
    if (result.state === "failed") {
      this.logger.warn("Scene loaded failed", result.errors);
      return;
    }
    const data = result.data as { engineId: UUIDDef };
    this.threadManagerId = data.engineId;
    this.threads.add(this.threadManagerId);
    this.logger.debug("Scene loaded successfully", result.data);
    if (this.unregisteredMethodItems.size > 0) {
      this.emit<"updateRemote">({
        from: this.engineId,
        to: this.threadManagerId,
        command: {
          action: "updateRemote",
          remote: {
            methods: this.createUpdateMethodsMap(),
            components: {},
          },
        },
      });
      this.unregisteredMethodItems.clear();
    }
    return this.connection;
  }

  private onMessage<T extends NewebEventActionType>(message: NewebMessage<T>) {
    const command = message.command;
    const action = command.action;
    switch (action) {
      case "result":
        const sync = message.sync;
        const resultListener = this.results.get(sync);
        if (resultListener) {
          this.results.delete(sync);
          resultListener.errors = (command as WorkerEventMap["result"]).errors;
          resultListener.data = (command as WorkerEventMap["result"]).data;
          resultListener.stage = "completed";
        }
        break;
      case "callMethod": {
        this.callMethod(message as NewebMessage<"callMethod">);
        break;
      }
      case "updateRemote": {
        this.onUpdateRemote(message as NewebMessage<"updateRemote">);
        break;
      }
      case "loadSceneFromUrl": {
        this.loadSceneFromUrl(message as NewebMessage<"loadSceneFromUrl">);
        break;
      }
      default: {
        this.logger.warn(
          "unhandled command from dispatcher",
        );
      }
    }
  }

  private async loadSceneFromUrl(message: NewebMessage<"loadSceneFromUrl">) {
    const sceneUrl = message.command.sceneUrl;
    if (!sceneUrl) {
      this.logger.warn("loadSceneFromUrl: missing URL", message);
      if (message.sync) {
        const result = this.createMessageResult("loadSceneFromUrl", message, message.from, ["Missing scene URL"]);
        return this.router(result);
      }
      return;
    }
    try {
      const url = new URL(sceneUrl);
      let sceneDef: SceneDef | undefined;
      const path = this.pathFactory.buildRoot(url);
      if (this.isWorker) {
        sceneDef = await path.load<SceneDef>();
        if ((sceneDef as SceneDefParent).config.thread.name !== this.threadName) {
          sceneDef = undefined;
        }
      }
      if (!sceneDef) {
        this.logger.warn("loadSceneFromUrl: scene not found", message);
        if (message.sync) {
          const result = this.createMessageResult("loadSceneFromUrl", message, message.from, ["Scene not found"]);
          return this.router(result);
        }
        return;
      }
      const loaded = await this.sceneFactory.buildSceneDef(path, sceneDef);
      if (!loaded) {
        this.logger.warn("loadSceneFromUrl: failed to build scene", message);
        if (message.sync) {
          const result = this.createMessageResult("loadSceneFromUrl", message, message.from, ["Failed to build scene"]);
          return this.router(result);
        }
        return;
      }
      if (message.sync) {
        const result = this.createMessageResult("loadSceneFromUrl", message, message.from);
        return this.router(result);
      }
    } catch (error) {
      this.logger.error("loadSceneFromUrl: error loading scene", error);
      if (message.sync) {
        const result = this.createMessageResult("loadSceneFromUrl", message, message.from, ["Error loading scene"]);
        return this.router(result);
      }
    }
  }

  private async callMethod(message: NewebMessage<"callMethod">) {
    if (message.sync) {
      const method = this.rpcFactory.getMethod(message.command.method, { local: true });
      if (!method) {
        const result = this.createMessageResult("callMethod", message, message.from, ["Method not found"]);
        this.router(result);
        return;
      }
      let data = undefined;
      if (method.isAsync) {
        const response = await method.call(message.command.params);
        data = response;
      } else {
        data = method.callSync(message.command.params);
      }
      const result = this.createMessageResult("callMethod", message, message.from, data);
      this.router(result);
    }
  }

  private createMessageResult<T extends NewebEventResultAction>(
    action: T,
    message: NewebMessage<T>,
    to: UUIDDef | string,
    data?: unknown,
    errors?: string[]
  ): CreateNewebResult<T> {
    const result: CreateNewebResult<T> = {
      from: this.engineId,
      to,
      sync: message.sync,
      command: {
        action: "result",
        resultAction: action,
        data,
        errors,
      },
    }
    if (message.clientId) {
      result.clientId = message.clientId;
    }
    return result
  }

}

