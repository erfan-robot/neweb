import type { NewebContextManager, Logger, NewebObject, SceneConfig, NewebWorkerOptions } from "../index.ts";
import type { EventProvider, NewebCommunication } from "../objects/index.ts";
import { NewebWorkerConnection } from "../objects/index.ts";
import { threadManager } from "../thread/index.ts";

export class NewebWorkerFactory implements NewebObject {
  public static objectName: string = "NewebWorkerFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebWorkerFactory.objectName;
  }

  get hasWorker(): boolean {
    return !!this.worker;
  }

  public communication: NewebCommunication | undefined;
  public readonly threadManagerName: string;
  public readonly id: number = 0;
  public readonly workerConnection: NewebWorkerConnection;

  private threadManager = threadManager;
  private isWorker: boolean = false;
  private worker: Worker | undefined;
  private logger: Logger;
  private contextManager: NewebContextManager;

  constructor(id: number, contextManager: NewebContextManager) {
    this.id = id;
    this.threadManagerName = this.threadManager.threadName;
    this.contextManager = contextManager;
    this.threadManager.stop();
    this.isWorker = contextManager.isWorker;
    this.logger = contextManager.getLogger(this);
    this.workerConnection = new NewebWorkerConnection(
      this.contextManager.createId(this),
      this.contextManager,
    );
    if (this.isWorker) {
      this.workerConnection.setProvider(globalThis.self as unknown as EventProvider);
    }
  }

  async build(): Promise<NewebWorkerConnection> {
    if (this.worker) return this.workerConnection;
    this.logger.debug("create ThreadManager Worker");
    const options: NewebWorkerOptions = {
      name: this.threadManager.threadName,
      type: "module",
      credentials: this.contextManager.config.credentials
    };
    const worker = new Worker(this.threadManager.url, options);
    this.worker = worker;
    this.workerConnection.setProvider(worker);
    this.workerConnection.communication = this.contextManager.communication;
    return this.workerConnection;
  }

  async destroy() {
    if (this.worker) {
      this.workerConnection.clearProvider();
      this.worker.terminate();
      this.worker = undefined;
    }
  }
}
