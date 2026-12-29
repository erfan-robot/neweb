import type { NewebContextManager, NewebObject, ObservableType } from "./../index.ts";
import { Observable } from "../index.ts";

export class NewebObservableFactory implements NewebObject {
  public static objectName: string = "NewebObservableFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebObservableFactory.objectName;
  }

  public readonly id: number = 0;

  private contextManager: NewebContextManager;

  constructor(id: number, contextManager: NewebContextManager) {
    this.id = id;
    this.contextManager = contextManager;
  }

  build<T = unknown>(name: string, data: T, type: ObservableType) {
    const logger = this.contextManager.getLogger(this);
    const observable = new Observable(
      this.contextManager.createId(this),
      name,
      logger,
      data,
      type
    );
    return observable;
  }
}
