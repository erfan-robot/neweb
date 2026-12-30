import type {
  ThreadEvent,
  NewebMessage,
  NewebEventActionType,
  NewebEventResultAction,
  CreateNewebResult,
  RemoteConnection
} from "./index.ts";
import type { SceneConfigParent, UUIDDef, NewebWorkerOptions } from "../../def/index.ts";
import type { NewebObject } from "../primitives/index.ts";
import { Logger } from "../objects/logger.object.ts";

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
      worker.addEventListener(
        "message",
        this.bindedOnMessage,
      );
      this.workersMap.set(payload.threadId, worker);
      this.workersMap.set(message.command.thread, worker);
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
