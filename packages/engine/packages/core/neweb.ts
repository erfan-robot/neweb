import type { Runtime, UUIDDef, VersionDef } from "../def/index.ts";
import type { NewebObject, NewebOptions } from "./index.d.ts";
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
    return this.running;
  }

  get loaded() {
    return this._loaded.promise;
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

  private _running: Deferred<NewebRuntimeResult, string> | undefined;
  private _loaded: Deferred<boolean, boolean> | undefined;
  private contextManager: NewebContextManager;

  constructor(options?: NewebOptions) {
    this.start = performance.now();
    this.threadName = options?.threadName || "main";
    this.isWorker = !!options?.worker;
    if (this.isWorker && options?.worker.threadId) {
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

  async shutDown() {
    if (!this._running) {
      return;
    }
    const result: NewebRuntimeResult = {
      start: this.start,
      stop: 0,
    };
    try {
      result.errors = await this.contextManager.destroy();
      result.stop = performance.now();
      this._running.resolve(result);
    } catch (error) {
      result.errors = [error as Error];
    }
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
      this._loaded.resolve(true);
      if (!result) {
        throw new Error(`something went wrong: ${result}`);
      }
    } catch (error) {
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
      await this.contextManager.destroy();
    } catch (error) {
      result.errors = [error as Error];
    }
    this.engines.delete(this.engineId);
    return result;
  }
}
