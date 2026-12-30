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
  WorkerStopEvent,
} from "./../index.d.ts";
import { NewebCommunicationResult } from "./../index.ts";
import { isEngineId, isMethodSelector } from "../thread/event.type.ts";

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

  public readonly resultFactory = (sync: NewebEventSync, action?: NewebEventResultAction): NewebCommunicationResult => {
    return new NewebCommunicationResult(sync, action);
  }

  get httpConnection() {
    return this.serverClientCommunication.httpConnection;
  }

  get websocketConnection() {
    return this.serverClientCommunication.websocketConnection;
  }

  public httpEmitter: ((request: Request) => Promise<Response>) | undefined;
  public addWebSocket: ((websocket: WebSocket, engineId: UUIDDef) => void) | undefined;

  public connected: boolean = false;
  public isWorker: boolean;
  public engineId: UUIDDef;
  public threadName: string;
  public workerConnection: NewebWorkerConnection | undefined;
  private _serverClientCommunication: NewebServerClientCommunication | undefined;
  get serverClientCommunication(): NewebServerClientCommunication {
    if (!this._serverClientCommunication) throw new Error("serverClientCommunication has not been attached");
    return this._serverClientCommunication;
  }
  set serverClientCommunication(value: NewebServerClientCommunication) { this._serverClientCommunication = value; }
  private _sceneFactory: NewebSceneFactory | undefined;
  get sceneFactory(): NewebSceneFactory {
    if (!this._sceneFactory) throw new Error("sceneFactory has not been attached");
    return this._sceneFactory;
  }
  set sceneFactory(value: NewebSceneFactory) { this._sceneFactory = value; }
  private _pathFactory: NewebPathFactory | undefined;
  get pathFactory(): NewebPathFactory {
    if (!this._pathFactory) throw new Error("pathFactory has not been attached");
    return this._pathFactory;
  }
  set pathFactory(value: NewebPathFactory) { this._pathFactory = value; }
  public threadManagerId: UUIDDef;
  public app: NewebApp;

  public readonly results: Map<string | number | UUIDDef, NewebCommunicationResult> = new Map();
  public readonly threads: Set<string | UUIDDef> = new Set();
  public readonly id: number = 0;

  private connection: NewebWorkerConnection;
  private singleThreaded: boolean = false;
  private mode: SceneConfigParent["mode"] = "prod";
  private config: NewebConfig;
  private hostMethodsEmitted = false;
  private registeredHostMethods: Set<MethodSelector> = new Set();
  private unregisteredMethodItems: Set<SerializedMethod> = new Set();

  private readonly pendingTargets = new Map<NewebCommunicationResult, string>();
  private readonly workerStopListeners = new Set<(event: WorkerStopEvent) => void>();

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
    this.config = config;
    this.singleThreaded = config.singleThreaded;
    this.app = this.contextManager.app;
    this.isWorker = this.contextManager.isWorker;
    this.logger = this.contextManager.getLogger(this);
    this.connection = this.workerFactory.workerConnection;
    this.threadManagerId = config.options?.worker?.threadManagerId ?? this.contextManager.generateRandomId("uuid");
  }

  public updateConfig(config: NewebConfig) {
    if (this.isWorker) {
      this.serverClientCommunication.isHost=config.isHost;
      this.serverClientCommunication.isClient=!config.isHost;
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
    this.serverClientCommunication.guardActive = this.mode === "prod" || this.mode === "staging";
    if (config.isHost) this.serverClientCommunication.configureGuard(config);
    if (config.isHost && !this.serverClientCommunication.isHost) {
      this.serverClientCommunication.mode = "host";
    }
    if (!config.isHost) {
      this.serverClientCommunication.mode = "client";
    }
  }

  public emitThreadMessage<T extends NewebEventActionType>(event: ThreadEvent): void {
    const message = event.data as NewebMessage<T>;
    if (message.command.action === "workerStopped") {
      // Only the owning manager delivers native lifecycle events. Never
      // process these via the HTTP/socket router or a locally emitted command.
      if (message.from === this.threadManagerId && message.to === this.engineId) {
        this.onWorkerStop((message as NewebMessage<"workerStopped">).command.stop);
      }
      return;
    }
    // Incoming requests that are local or directly routed to a worker do not own an
    // outgoing result slot. Allocate an independent root correlation for a network bridge.
    if (message.command.action === "result" || this.isWorker || message.to===this.engineId ||
      message.to===this.threadName || this.threads.has(message.to) || this.knownThreads.has(message.to)) {
      this.router(message);
      return;
    }
    if (message.sync===undefined) return;
    const sync=message.sync;
    const action=message.command.action;
    if (action === "result" || action === "workerStopped") return;
    const request=this.emit({...message,from:this.engineId,sync:undefined});
    if (!request) return;
    void request.onComplete().then(value=>this.router({from:this.engineId,to:message.from,sync,
      command:{action:"result",resultAction:action,data:value.data,errors:value.error}}));
  }

  subscribeWorkerStop(listener: (event: WorkerStopEvent) => void): () => void {
    this.workerStopListeners.add(listener);
    return () => { this.workerStopListeners.delete(listener); };
  }

  private onWorkerStop(event: WorkerStopEvent): void {
    const {threadId,threadName,reason} = event;
    if (!isEngineId(threadId) || typeof threadName !== "string" ||
        !["error","messageerror","requested"].includes(reason)) return;
    if (!this.isWorker && this.knownThreads.get(threadName) !== threadId) return;
    this.knownThreads.delete(threadName);
    this.threads.delete(threadId);
    this.threads.delete(threadName);
    this.rpcFactory.removeRemoteWorker(threadId);
    for (const [sync, result] of this.results) {
      const target = this.pendingTargets.get(result);
      if (target !== threadId && target !== threadName) continue;
      this.results.delete(sync);
      this.pendingTargets.delete(result);
      result.errors = [`worker stopped (${reason}): ${threadName}`];
      result.stage = "failed";
    }
    const notice = Object.freeze({threadId,threadName,reason});
    for (const listener of [...this.workerStopListeners]) {
      try { listener(notice); }
      catch (error) { this.logger.warn("worker stop listener failed", error); }
    }
  }

  async destroyOwnedWorkers(): Promise<void> {
    if (this.isWorker || !this.workerFactory.hasWorker) return;
    const result = this.emit({from:this.engineId,to:this.threadManagerId,command:{action:"destroyAll"}});
    if (!result) return;
    // The manager may already have silently exited. Never strand application
    // shutdown waiting for a notification the native runtime cannot deliver.
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([result.onComplete(), new Promise<void>(resolve => {
        timer = setTimeout(resolve, Math.min(this.config.requestTimeoutMs, 1000));
      })]);
    } finally { if (timer !== undefined) clearTimeout(timer); }
  }

  public close(): void {
    for (const result of this.results.values()) {
      result.errors=["engine shutdown"];
      result.stage="failed";
    }
    this.results.clear();
    this.pendingTargets.clear();
    this.workerStopListeners.clear();
    for (const threadId of this.knownThreads.values()) this.rpcFactory.removeRemoteWorker(threadId);
    this.knownThreads.clear();
    this.threads.clear();
  }

  public updateHostMethods(): void {
    let needToEmit = false
    const remoteMethodMap = this.createUpdateMethodsMap();

    if (!remoteMethodMap) return;
    needToEmit = this.isWorker || (!this.singleThreaded && this.workerFactory.hasWorker && !!this.threadManagerId);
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
    result?.onComplete().then(() => {
      if (result.state === "completed") {
        for (const meta of this.unregisteredMethodItems) this.registeredHostMethods.add(meta.selector);
        this.unregisteredMethodItems.clear();
      }
    });
  }

  public emit<T extends NewebEventActionType>(message: NewebMessage<T>): NewebCommunicationResult | undefined {
    this.logger.debug("Emitting message", message);
    const sync = message.sync ?? this.contextManager.generateRandomId("uuid");
    message.sync = sync;
    const existing = this.results.get(sync);
    if (message.command.action === "workerStopped") return;
    if (message.command.action === "result") {
      this.router(message);
      return existing;
    }
    if (existing?.state === "processing") {
      const duplicate=this.resultFactory(sync,message.command.action);
      duplicate.errors=["duplicate pending correlation ID"];duplicate.stage="failed";return duplicate;
    }
    const result = this.resultFactory(sync, message.command.action);
    this.results.set(sync, result);
    const target = message.command.action === "createThread"
      ? (message as NewebMessage<"createThread">).command.threadId
      : this.knownThreads.get(message.to) ?? message.to;
    this.pendingTargets.set(result, target);
    void result.onComplete().then(() => { this.pendingTargets.delete(result); });
    result.startTimeout(this.config.requestTimeoutMs,()=>{if(this.results.get(sync)===result)this.results.delete(sync);});
    try {
      this.router(message);
    } catch (error) {
      result.errors = [String(error)];
      result.stage = "failed";
      this.results.delete(sync);
    }
    return result;
  }

  public router<T extends NewebEventActionType>(message: NewebMessage<T>) {
    if (message.command.action === "workerStopped") return;
    const to = message.to;
    if (to === this.threadName || to === this.engineId) {
      this.logger.debug(`Routing message to self ${this.engineId}`, message);
      return this.onMessage(message);
    }
    if (this.isWorker) {
      this.connection.dispatchEvent(message);
      return;
    }
    if (this.threads.has(to) || this.knownThreads.has(to)) {
      this.logger.debug(`Routing message to thread`, message);
      if (this.singleThreaded) {
        return this.onMessage(message);
      }
      this.connection.dispatchEvent(message);
      return;
    }
    const result = this.serverClientCommunication.router(message);
    if (result) return;
    this.logger.warn(`No thread found for message`, message);
    const sync = message.sync;
    if (sync !== undefined) {
      const result = this.results.get(sync);
      if (result) {
        result.errors = [...(result.errors ?? []), "thread not found"];
        result.stage = "failed";
        this.results.delete(sync);
      }
    }
  }

  public async loadSceneInThread(path: NewebPath, sceneDef: SceneDef) {
    const threadName = (sceneDef as SceneDefParent).config?.thread?.name;
    if (!threadName) return false;
    if (threadName !== this.threadName) {
      if (this.singleThreaded || this.isWorker) {
        return await this.loadSingleThreaded(path, sceneDef, threadName);
      } else {
        return await this.loadMultiThreaded(path, threadName);
      }
    }
    return await this.sceneFactory.buildSceneDef(path, sceneDef, true);
  }

  private createUpdateMethodsMap(): RemoteConnection["methods"] | undefined {
    let remoteMethodMap: RemoteConnection["methods"] = {};
    remoteMethodMap[this.engineId] = {};
    for (const methodMeta of Object.values(this.rpcFactory.hostMethods)) {
      if (this.registeredHostMethods.has(methodMeta.selector)) continue;
      this.unregisteredMethodItems.add(methodMeta);
      remoteMethodMap[this.engineId][methodMeta.selector] = methodMeta;
    }
    return this.unregisteredMethodItems.size > 0 ? remoteMethodMap : undefined;
  }

  private onUpdateRemote(message: NewebMessage<"updateRemote">) {
    for (const [engineId, methods] of Object.entries(message.command.remote.methods)) {
      if (!isEngineId(engineId) || engineId === this.engineId) continue;
      this.rpcFactory.remoteMethods[engineId] = {...this.rpcFactory.remoteMethods[engineId], ...methods};
      for (const [selector, metadata] of Object.entries(methods)) {
        if (isMethodSelector(selector)) this.rpcFactory.registerRemoteMethod(engineId,selector,metadata);
      }
    }
    if (message.sync !== undefined) this.router(this.createMessageResult("updateRemote",message,message.from));
  }

  private async loadSingleThreaded(path: NewebPath, sceneDef: SceneDef, threadName: string): Promise<boolean> {
    const key = threadName + ":" + path.resourceUrl.href;
    if (this.threadScenes.has(key)) return true;
    const loaded = await this.sceneFactory.buildSceneDef(path, sceneDef, true);
    if (loaded) this.threadScenes.set(key, sceneDef);
    return loaded;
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
      if (!await this.buildThreadManager(this.threadManagerId)) return false;
    }
    let result: NewebCommunicationResult | undefined;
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
    if (createThread) {
      if (!result) return false;
      await result.onComplete();
      if (result.state === "failed") {
        // A stop subscriber can synchronously start a replacement worker before
        // this old create result continues. Never remove that new alias.
        if (this.knownThreads.get(threadName) === threadId) this.knownThreads.delete(threadName);
        this.threads.delete(threadId);
        return false;
      }
    }
    result = this.emit<"loadSceneFromUrl">({
      from: this.engineId,
      to: threadId,
      command: {
        action: "loadSceneFromUrl",
        sceneUrl: path.resourceUrl.href
      }
    });
    if (!result) return false;
    await result.onComplete();
    if (result.state === "failed") {
      this.logger.warn("Scene loaded failed", result.errors);
      return false;
    }
    this.logger.debug("Scene loaded successfully", result.data);
    return true;
  }

  private async buildThreadManager(threadEngineId: UUIDDef): Promise<NewebWorkerConnection | undefined> {
    if (this.serverClientCommunication.hostWsUrl && !await this.websocketConnection.whenReady()) return;
    if (!this.serverClientCommunication.hostWsUrl && this.serverClientCommunication.hostUrl && !await this.httpConnection.whenReady()) return;
    this.connection = await this.workerFactory.build();
    let methods = this.createUpdateMethodsMap() ?? {};
    if (!this.hostMethodsEmitted) {
      methods = { ...methods, ...this.rpcFactory.methodsFromHost };
      this.hostMethodsEmitted = true;
    }
    const event: NewebMessage<"createThreadManager"> = {
      from: this.engineId,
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
    const result = this.emit(event);
    if (!result) return;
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
            methods: this.createUpdateMethodsMap() ?? {},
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
        if (sync === undefined) break;
        const resultListener = this.results.get(sync);
        if (resultListener && resultListener.resultAction === (command as WorkerEventMap["result"]).resultAction) {
          this.results.delete(sync);
          resultListener.errors = (command as WorkerEventMap["result"]).errors;
          resultListener.data = (command as WorkerEventMap["result"]).data;
          resultListener.stage = resultListener.errors?.length ? "failed" : "completed";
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
      if (message.sync !== undefined) {
        const result = this.createMessageResult("loadSceneFromUrl", message, message.from, undefined, ["Missing scene URL"]);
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
        if ((sceneDef as SceneDefParent | undefined)?.config?.thread?.name !== this.threadName) {
          sceneDef = undefined;
        }
      }
      if (!sceneDef) {
        this.logger.warn("loadSceneFromUrl: scene not found", message);
        if (message.sync !== undefined) {
          const result = this.createMessageResult("loadSceneFromUrl", message, message.from, undefined, ["Scene not found"]);
          return this.router(result);
        }
        return;
      }
      const loaded = await this.sceneFactory.buildSceneDef(path, sceneDef);
      if (!loaded) {
        this.logger.warn("loadSceneFromUrl: failed to build scene", message);
        if (message.sync !== undefined) {
          const result = this.createMessageResult("loadSceneFromUrl", message, message.from, undefined, ["Failed to build scene"]);
          return this.router(result);
        }
        return;
      }
      if (message.sync !== undefined) {
        const result = this.createMessageResult("loadSceneFromUrl", message, message.from);
        return this.router(result);
      }
    } catch (error) {
      this.logger.error("loadSceneFromUrl: error loading scene", error);
      if (message.sync !== undefined) {
        const result = this.createMessageResult("loadSceneFromUrl", message, message.from, undefined, ["Error loading scene"]);
        return this.router(result);
      }
    }
  }

  private async callMethod(message: NewebMessage<"callMethod">) {
    if (message.sync !== undefined) {
      const method = this.rpcFactory.getMethod(message.command.method, { local: true });
      if (!method) {
        const result = this.createMessageResult("callMethod", message, message.from, undefined, ["Method not found"]);
        this.router(result);
        return;
      }
      try {
        const data = await method.call(message.command.params);
        this.router(this.createMessageResult("callMethod", message, message.from, data));
      } catch (error) {
        this.router(this.createMessageResult("callMethod", message, message.from, undefined, [String(error)]));
      }
    }
  }

  private createMessageResult<T extends NewebEventResultAction>(
    action: T,
    message: NewebMessage<T>,
    to: UUIDDef | string,
    data?: unknown,
    errors?: string[]
  ): CreateNewebResult<T> {
    if (message.sync === undefined) throw new Error("Missing correlation ID");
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

