import type {
  ThreadEvent,
  NewebMessage,
  NewebEventActionType,
  NewebEventResultAction,
  CreateNewebResult,
  RemoteConnection,
  WorkerStopEvent
} from "./index.ts";
import type { SceneConfigParent, UUIDDef, NewebWorkerOptions } from "../../def/index.ts";
import type { NewebObject } from "../primitives/index.ts";
import { Logger } from "../objects/logger.object.ts";
import { isRecord } from "./event.type.ts";

class ThreadManager implements NewebObject {
  public static objectName: string = "ThreadManager";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return ThreadManager.objectName;
  }

  public mainId: UUIDDef | undefined;
  public config?: SceneConfigParent;
  public threadId: UUIDDef | undefined;
  public remoteMethods: RemoteConnection["methods"] = {};
  public remoteComponents: RemoteConnection["components"] = {};

  public readonly workersMap: Map<string | UUIDDef, Worker> = new Map();
  public readonly threadName = "ThreadManager.thread";
  public readonly id: number = 0;

  private readonly childIds = new Map<Worker, UUIDDef>();
  private readonly childStops = new Map<Worker, (reason: WorkerStopEvent["reason"]) => void>();

  private self = globalThis.self as unknown as Worker;
  private newebFactoryUrl: string = "";
  private newebUrl: string = "";
  private name = "ThreadManager";
  private logger: Logger = undefined as unknown as Logger;
  private bindedOnMessage: ((event: ThreadEvent) => void) | undefined;

  private static _construtor: ThreadManager | undefined;
  constructor() {
    if (ThreadManager._construtor) {
      return ThreadManager._construtor;
    }
    ThreadManager._construtor = this;
    this.id = Date.now();
    this.init();
    return ThreadManager._construtor;
  }

  stop() {
    if (!this.bindedOnMessage) {
      this.logger.warn(
        "something did go wrong, EventDispatcher not conntect",
        this,
      );
      throw new Error("something did go wrong, EventDispatcher not conntect");
    }
    this.self?.removeEventListener("message", this.bindedOnMessage);
  }

  private init() {
    this.logger = new Logger(this);
    if (this.bindedOnMessage) {
      this.logger.warn(
        "something did go wrong, EventDispatcher created twice",
        this,
      );
      throw new Error("something did go wrong, EventDispatcher created twice");
    }
    this.bindedOnMessage = this.onEvent.bind(this);
    this.self?.addEventListener("message", this.bindedOnMessage);
  }

  private router<T extends NewebEventActionType>(message: NewebMessage<T>) {
    const to = message.to;
    if (to === this.threadName || to === this.threadId) {
      if (message.command.action === "result") {
        return this.onResult(message as NewebMessage<"result">);
      }
      return this.onMessage(message);
    }
    if (to === "main" || to === this.mainId) {
      if (message.command.action === "result") {
        const result = message as NewebMessage<"result">;
        if (result.command.resultAction === "createNeweb") return this.self.postMessage({...result,command:{...result.command,resultAction:"createThread"}});
      }
      return this.self.postMessage(message);
    }
    // A lifecycle notice is emitted only by this manager, never forwarded from a child.
    if (message.command.action === "workerStopped") return;
    let worker = this.workersMap.get(to);
    if (worker) {
      return worker.postMessage(message);
    }
    if (message.clientId) {
      let worker = this.workersMap.get(message.clientId);
      if (worker) {
        return worker.postMessage(message);
      }
    }
    this.logger.warn("unknown message target send to host", to);
    this.self.postMessage(message);
  }

  public onEvent(event: ThreadEvent) {
    this.logger.debug("onEvent", event.data);
    if (!event.isTrusted) return;
    this.router(event.data);
  }

  private onResult(message: NewebMessage<"result">) {
    if (message.command.resultAction === "createNeweb") {
      return this.onFactoryResult(message as unknown as NewebMessage<"result">);
    }
    return this.onWorkerResult(message);
  }

  private onFactoryResult(message: NewebMessage<"result">) {
    switch (message.command.resultAction) {
      case "createNeweb": {
        this.logger.debug("createNewebResult", message);
        break;
      }
    }
  }

  private onWorkerResult(message: NewebMessage<"result">) {
    this.logger.debug("onWorkerResult", message);
  }

  private onMessage<T extends NewebEventActionType>(message: NewebMessage<T>) {
    try {
      const commandType = message.command.action;
      switch (commandType) {
        case "createThreadManager": {
          this.createThreadManager(message as NewebMessage<"createThreadManager">);
          break;
        }
        case "updateRemote": {
          this.updateRemote(message as NewebMessage<"updateRemote">);
          break;
        }
        case "destroyThread": {
          const request = message as NewebMessage<"destroyThread">;
          if (request.from !== this.mainId) break;
          const worker = this.workersMap.get(request.command.thread);
          const stop = worker && this.childStops.get(worker);
          if (stop) stop("requested");
          if (request.sync !== undefined) this.router(this.createMessageResult("destroyThread", request, request.from, undefined, stop ? undefined : ["thread not found"]));
          break;
        }
        case "destroyAll": {
          const request = message as NewebMessage<"destroyAll">;
          if (request.from !== this.mainId) break;
          for (const stop of [...this.childStops.values()]) stop("requested");
          if (request.sync !== undefined) this.router(this.createMessageResult("destroyAll", request, request.from));
          break;
        }
        case "createThread": {
          this.createThread(message as NewebMessage<"createThread">);
          break;
        }
      }
    } catch (e) {
      this.logger.warn("something went wrong with the dispatched messages", e);
      throw new Error(
        `[worker][${this.name}] something went wrong with the dispatched messages`,
      );
    }
  }

  private createThreadManager(message: NewebMessage<"createThreadManager">) {
    if (this.mainId) {
      this.logger.warn("event dispatcher already initilized");
      return;
    }
    const command = message.command;
    this.mainId = command.newebId;
    this.newebFactoryUrl = command.newebFactoryUrl;
    this.newebUrl = command.newebUrl;
    this.config = command.config;
    this.threadId = command.threadManagerId;
    if (command.remote) {
      this.remoteMethods = command.remote.methods;
      this.remoteComponents = command.remote.components;
    }
    if (command.config) {
      this.config = command.config;
    }
    Logger.runtime = "worker";
    this.logger = new Logger(this);
    if (message.sync !== undefined) {
      const result = this.createMessageResult("createThreadManager", message, this.mainId, { engineId: this.threadId });
      this.router(result)
    }
  }

  private createMessageResult<T extends NewebEventResultAction>(
    action: T,
    message: NewebMessage<T>,
    to: UUIDDef | string,
    data?: unknown,
    errors?: string[]
  ): CreateNewebResult<T> {
    return {
      from: this.threadId! as UUIDDef,
      to,
      sync: message.sync!,
      command: {
        action: "result",
        resultAction: action,
        data,
        errors,
      },
    };
  }

  private updateRemote(message: NewebMessage<"updateRemote">) {
    const methods = message.command.remote.methods;
    for (const [id, remoteMethod] of Object.entries(methods)) {
      this.remoteMethods[id as UUIDDef] = {...this.remoteMethods[id as UUIDDef], ...remoteMethod};
    }
    const components = message.command.remote.components;
    for (const [id, remoteComponent] of Object.entries(components)) {
      this.remoteComponents[id as UUIDDef] = {...this.remoteComponents[id as UUIDDef], ...remoteComponent};
    }
    if (this.mainId && message.from !== this.mainId) {
      this.router({...message,to:this.mainId});
      return;
    }
    if (message.sync !== undefined) {
      this.router(this.createMessageResult("updateRemote",message,message.from,{remote:{methods:this.remoteMethods,components:this.remoteComponents}}));
    }
  }

  private createThread(message: NewebMessage<"createThread">) {
    const payload = message.command;
    try {
      if (!this.bindedOnMessage) {
        this.logger.warn("something went wrong setting up EventEmitter", this);
        throw new Error(
          `[worker][${this.name}] something went wrong setting up EventEmitter`,
        );
      }
      const to = message.to;
      if (!to) {
        this.logger.warn("no target specified for createThread", message);
        throw new Error(
          `[worker][${this.name}] no target specified for createThread`,
        );
      }
      let worker: Worker | undefined = this.workersMap.get(payload.threadId);
      if (worker) {
        let result = this.createMessageResult("createThread", message, message.from, {
          threadId: payload.threadId,
        });
        return this.router(result);
      }
      const from = message.from;
      const createFactoryEvent: NewebMessage<"createNeweb"> = {
        from,
        to,
        sync: message.sync,
        command: {
          action: "createNeweb",
          newebUrl: this.newebUrl,
          newebId: this.mainId!,
          threadId: payload.threadId,
          threadManagerId: this.threadId!,
          threadName: message.command.thread,
          remote: {
            methods: this.remoteMethods,
            components: this.remoteComponents,
          },
          config: this.config,
        },
      };
      const options: NewebWorkerOptions = {
        name: message.command.thread,
        type: "module",
        credentials: this.config?.thread?.options?.credentials
      };
      worker = new Worker(this.newebFactoryUrl, options);
      const owned = worker;
      const threadId = payload.threadId;
      const threadName = payload.thread;
      // Each closure owns precisely one native worker. Remove all aliases and
      // listeners before announcing a stop, so error/messageerror races are harmless.
      const onMessage = (event: ThreadEvent) => {
        const message: unknown = event.data;
        if (!isRecord(message) || typeof message.from !== "string" || typeof message.to !== "string" ||
            !isRecord(message.command) || typeof message.command.action !== "string") return;
        const action = message.command.action;
        if (action !== "workerStopped" && action !== "destroyThread" && action !== "destroyAll") this.onEvent(event);
      };
      const onError = (event: ErrorEvent) => {
        event.preventDefault();
        stop("error");
      };
      const onMessageError = () => stop("messageerror");
      const stop = (reason: WorkerStopEvent["reason"]) => {
        if (!this.childStops.delete(owned)) return;
        this.childIds.delete(owned);
        owned.removeEventListener("message", onMessage);
        owned.removeEventListener("error", onError);
        owned.removeEventListener("messageerror", onMessageError);
        for (const [alias, instance] of this.workersMap) {
          if (instance === owned) this.workersMap.delete(alias);
        }
        delete this.remoteMethods[threadId];
        delete this.remoteComponents[threadId];
        try { owned.terminate(); }
        catch (error) { this.logger.warn("worker termination failed", error); }
        const notice: WorkerStopEvent = {threadId, threadName, reason};
        if (!this.threadId || !this.mainId) return;
        const message = (to: UUIDDef): NewebMessage<"workerStopped"> => ({
          from: this.threadId!, to, command: {action:"workerStopped", stop:notice}
        });
        this.self.postMessage(message(this.mainId));
        for (const [sibling, id] of this.childIds) {
          try { sibling.postMessage(message(id)); }
          catch (error) { this.logger.warn("sibling stop notification failed", error); }
        }
      };
      this.childStops.set(owned, stop);
      this.childIds.set(owned, threadId);
      owned.addEventListener("message", onMessage);
      owned.addEventListener("error", onError);
      owned.addEventListener("messageerror", onMessageError);
      this.workersMap.set(threadId, owned);
      this.workersMap.set(threadName, owned);
      worker.postMessage(createFactoryEvent);
    } catch (error) {
      this.logger.warn(
        "something went wrong wile sending command to worker",
        error,
      );
      throw new Error(
        `[worker][${this.name}] something went wrong wile sending command to worker`,
      );
    }
  }
}

export const threadManager = new ThreadManager();
