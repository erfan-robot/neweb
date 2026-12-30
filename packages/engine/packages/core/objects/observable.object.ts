import type {
  Logger,
  NewebObject,
  SpecDef
} from "./../index.d.ts";

export type ObservableType = "input" | "event" | "resource" | "signal" | "ui" | "unknown";

export type ObservableComponents = NewebObject & {
  [key: string]: Observable<unknown>;
};

export class Observable<T = unknown> implements NewebObject {
  public static objectName: string = "Observable";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return Observable.objectName;
  }
  
  public spec?: SpecDef;
  public static specChecker: ((data: object | Array<unknown>, spec: SpecDef) => boolean) | undefined;
  public readonly components = new Set<NewebObject>();
  public readonly id: number = 0;
  public readonly name: string;
  public readonly type: ObservableType;

  public data: T;
  
  private disposed=false;
  private listeners = new Set<(data: T) => void>();
  private destroyListeners = new Set<(observable: Observable<T>) => void>();
  private logger: Logger;
  private needSpecChecker: boolean = false;

  constructor(
    id: number,
    name: string,
    logger: Logger,
    data: T,
    type: ObservableType
  ) {
    this.id = id;
    this.name = name;
    this.logger = logger;
    this.data = data;
    this.type = type;
    if (typeof data === "object") {
      this.needSpecChecker = true;
    }
  }

  addListener(listener: (data: T) => void) {
    if(this.disposed)throw new Error(`observable disposed: ${this.name}`);
    this.listeners.add(listener);
  }

  removeListener(listener: (data: T) => void) {
    this.listeners.delete(listener);
  }

  emit(data: T) {
    if (this.disposed || !this.listeners.size) return;
    if (Observable.specChecker && this.needSpecChecker) {
      if (!Observable.specChecker(data as object, this.spec!)) {
        this.logger.warn("spec check failed", data);
        return;
      }
    }
    for (const listener of this.listeners) {
      try {
        listener(data);
      } catch (error) {
        this.logger.warn(
          "error while emit, listener is not working",
          error,
          data,
          listener
        );
        this.listeners.delete(listener);
      }
    }
  }

  onDestroy(listener: (observable: Observable<T>) => void) {
    this.destroyListeners.add(listener);
  }

  destroy() {
    if(this.disposed)return;this.disposed=true;
    for (const listener of this.destroyListeners) {
      try {
        listener(this);
      } catch (error) {
        this.logger.warn(
          "error while emit, listener is not working",
          error,
          this.data,
          listener
        );
      }
    }
    this.listeners.clear();
    this.destroyListeners.clear();
    this.components.clear();
  }
}
