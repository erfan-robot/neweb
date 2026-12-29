import type { NewebComponentFactory, NewebContextManager, NewebObject, NewebRpcFactory } from "./../index.ts";
import { NewebWebsocketConnection } from "./../index.ts";

export class NewebWebsocketFactory implements NewebObject {
  public static objectName: string = "NewebWebsocketFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebWebsocketFactory.objectName;
  }

  public readonly id: number = 0;
  public componentFactory: NewebComponentFactory;

  private contextManager: NewebContextManager;
  private rpcFactory: NewebRpcFactory;
  private websocket: NewebWebsocketConnection | undefined;

  constructor(id: number, contextManager: NewebContextManager, rpcFactory: NewebRpcFactory) {
    this.id = id;
    this.contextManager = contextManager;
    this.rpcFactory = rpcFactory;
  }

  build() {
    if (this.websocket) return this.websocket;
    if (this.contextManager.isHost) return;
    this.websocket = new NewebWebsocketConnection(
      this.contextManager.createId(this),
      this.contextManager,
      this.rpcFactory
    );
    return this.websocket;
  }
}