import type {
  NewebContextManager,
  NewebObject,
  NewebRpcFactory,
  NewebCommunication,
  NewebWebsocketFactory,
  NewebHttpFactory,
} from "../index.ts";
import {
  NewebServerClientCommunication
} from "../index.ts";

export class NewebServerClientCommunicationFactory implements NewebObject {
  public static objectName: string = "NewebServerClientCommunicationFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebServerClientCommunicationFactory.objectName;
  }
  
  public readonly id: number = 0;

  private serverClientCommunication: NewebServerClientCommunication;
  private contextManager: NewebContextManager;
  private rpcFactory: NewebRpcFactory;
  private websocketFactory: NewebWebsocketFactory;
  private httpFactory: NewebHttpFactory;

  constructor(id: number,
    contextManager: NewebContextManager,
    rpcFactory: NewebRpcFactory,
    websocketFactory: NewebWebsocketFactory,
    httpFactory: NewebHttpFactory
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.rpcFactory = rpcFactory;
    this.websocketFactory = websocketFactory;
    this.httpFactory = httpFactory;
  }

  build(communication: NewebCommunication) {
    if (this.serverClientCommunication) return this.serverClientCommunication;
    const websocketConnection = this.websocketFactory.build();
    const httpConnection = this.httpFactory.build();
    this.serverClientCommunication = new NewebServerClientCommunication(
      this.id,
      this.contextManager,
      communication,
      websocketConnection,
      httpConnection,
    );
    httpConnection.communication = this.serverClientCommunication;
    websocketConnection.communication = this.serverClientCommunication;
    communication.addWebSocket = websocketConnection.addWebSocket.bind(websocketConnection);
    communication.httpEmitter = httpConnection.requestHandler.bind(httpConnection);
    this.serverClientCommunication.emit = communication.emit.bind(communication);
    return this.serverClientCommunication;
  }

}