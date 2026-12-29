import type { NewebComponentFactory, NewebContextManager, NewebObject, NewebRpcFactory } from "./../index.ts";
import { NewebHttpConnection } from "./../index.ts";

export class NewebHttpFactory implements NewebObject {
  public static objectName: string = "NewebHttpFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebHttpFactory.objectName;
  }

  public readonly id: number = 0;

  public componentFactory: NewebComponentFactory;
  private contextManager: NewebContextManager;
  private rpcFactory: NewebRpcFactory;
  private openApi: NewebHttpConnection | undefined;

  constructor(id: number, contextManager: NewebContextManager, rpcFactory: NewebRpcFactory) {
    this.id = id;
    this.contextManager = contextManager;
    this.rpcFactory = rpcFactory;
  }

  build() {
    if (this.openApi) return this.openApi;
    if (this.contextManager.isHost) return;
    this.openApi = new NewebHttpConnection(
      this.contextManager.createId(this),
      this.contextManager,
      this.rpcFactory
    );
    return this.openApi;
  }
}