import type { Runtime, UUIDDef, VersionDef } from "../def/index.ts";
import type { NewebObject, NewebOptions, WorkerStopEvent } from "./index.d.ts";
import { NewebContextManager, Logger, newebGenerateRandomId } from "./index.ts";


export type Deferred<T, D> = {
  promise: Promise<T>;
  resolve: (value: T | PromiseLike<T>) => void;
  reject: (reason?: D) => void;
};

export type NewebRuntimeResult = {
  start: number;
  stop: number;
  errors?: Error[];
};

export const NEWEB = "neweb.core";
export const NEWEB_RUNTIME = "neweb.core.runtime";

const newebSymbol = Symbol.for(NEWEB);
const newebRuntimeSymbol = Symbol.for(NEWEB_RUNTIME);
// Typ für das Property
export interface NewebGlobal {
  [newebSymbol]: Map<string, Neweb>;
  [newebRuntimeSymbol]: "maintained";
  Deno: unknown;
  Bun: unknown;
  process: unknown;
  window: unknown;
}

export class Neweb implements NewebObject {
  public static objectName: string = "Neweb";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return Neweb.objectName;
  }

  get running() {
    return this._active;
  }

  get loaded() {
    return this._loaded?.promise ?? Promise.resolve(false);
  }

  public readonly runtime: Runtime = "maintained";
  public readonly engineId: UUIDDef = newebGenerateRandomId("uuid");
  public readonly engines: Map<string, Neweb>;
  public readonly threadName: "main" | string;
  public readonly isWorker: boolean = false;
  public readonly version: VersionDef = "0.9.6";
  public readonly logger: Logger;
  public readonly start: number;
  public readonly id: number = 0;

  private _active = false;
  private _stopping: Promise<void> | undefined;
  private _running: Deferred<NewebRuntimeResult, string> | undefined;
  private _loaded: Deferred<boolean, boolean> | undefined;
  private contextManager: NewebContextManager;

  constructor(options?: NewebOptions) {
    this.start = performance.now();
    this.threadName = options?.threadName || "main";
    this.isWorker = !!options?.worker;
    if (options?.worker?.threadId) {
      this.engineId = options.worker.threadId;
    }
    const globalRuntime = globalThis as unknown as NewebGlobal;
    this.runtime = NewebContextManager.detectRuntime();
    if (!globalRuntime[newebSymbol]) {
      globalRuntime[newebSymbol] = new Map();
      globalRuntime[newebSymbol].set(this.engineId, this);
    } else {
      globalRuntime[newebSymbol].set(this.engineId, this);
    }
    this.engines = globalRuntime[newebSymbol];
    this.contextManager = new NewebContextManager(this, options);
    this.id = this.contextManager.createId(this);
    this.logger = this.contextManager.getLogger(this);
    this.logger.debug("Neweb instance created", this);
  }

  /** Subscribe to native child Worker errors and framework-requested stops. */
  subscribeWorkerStop(listener: (event: WorkerStopEvent) => void): () => void {
    return this.contextManager.communication.subscribeWorkerStop(listener);
  }

  async shutDown() {
    if (!this._running) return;
    if (this._stopping) return this._stopping;
    if (!await this.loaded || !this._active) return;
    if (this._stopping) return this._stopping;
    this._stopping = (async () => {
      const result = await this.onDestroy();
      this._active = false;
      this._running!.resolve(result);
    })();
    return this._stopping;
  }

  async startFromUrl(url: URL) {
    if (!this._running) {
      this._running = Promise.withResolvers();
      this._loaded = Promise.withResolvers();
    } else {
      return this._running.promise;
    }
    try {
      const result = await this.contextManager.buildRoot(url);
      if (!result) {
        throw new Error(`something went wrong: ${result}`);
      }
      this._active = true;
      this._loaded.resolve(true);
    } catch (error) {
      this._loaded.resolve(false);
      const result = await this.onDestroy(
        [error] as NewebRuntimeResult["errors"],
      );
      this.logger.error("while startFromUrl", error);
      this._running.resolve(result);
    }
    return this._running.promise;
  }

  private async onDestroy(errors?: NewebRuntimeResult["errors"]) {
    const result: NewebRuntimeResult = {
      start: this.start,
      stop: performance.now(),
      errors,
    };
    try {
      const cleanupErrors = await this.contextManager.destroy();
      if (cleanupErrors?.length) result.errors = [...(errors ?? []), ...cleanupErrors];
    } catch (error) {
      result.errors = [...(errors ?? []), error as Error];
    }
    result.stop = performance.now();
    this.engines.delete(this.engineId);
    return result;
  }
}
