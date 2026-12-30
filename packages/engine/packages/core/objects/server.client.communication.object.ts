import type {
  NewebContextManager,
  HostConnectionGuard,
  Logger,
  NewebCommunication,
  NewebCommunicationResult,
  NewebConfig,
  NewebEventActionType,
  NewebEventResult,
  NewebEventSync,
  NewebHttpConnection,
  NewebMessage,
  NewebObject,
  NewebWebsocketConnection,
  UUIDDef,
  CallMethodAction,
  RemoteConnection,
} from "./../index.d.ts";

import { isEngineId } from "../thread/event.type.ts";

export class NewebServerClientCommunication implements NewebObject {
  public static objectName: string = "NewebServerClientCommunication";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebServerClientCommunication.objectName;
  }

  set mode(mode: "host" | "client") {
    if (mode === "host") {
      this.isHost = true;
      this.isClient = false;
    } else {
      this.isHost = false;
      this.isClient = true;
      this.connectToHost();
    }
  }

  get isConnected(): boolean {
    return this.websocketConnection.isConnected || this.httpConnection.isConnected;
  }

  public isClient = false;
  public isHost = false;
  public engineId: UUIDDef;
  public hostId: UUIDDef | undefined;
  public clientId: UUIDDef | undefined;
  public guardActive = false;
  public hostWsUrl: string | undefined;
  public hostUrl: string | undefined;
  public hostGuards: Map<UUIDDef, HostConnectionGuard> | undefined;
  public httpInterceptor: ((request: Request, response: Response) => Promise<Response>) | undefined;
  public websocketInterceptor: ((request: Request, response: Response) => Promise<Response>) | undefined;

  public readonly httpEmitter: (request: Request) => Promise<Response>;
  public readonly clients: Map<UUIDDef, number> = new Map();
  public readonly requests: Map<NewebEventSync, NewebCommunicationResult> = new Map();
  public readonly websocketConnection: NewebWebsocketConnection;
  public readonly httpConnection: NewebHttpConnection;
  public readonly id: number = 0;

  private readonly contextManager: NewebContextManager;
  private readonly communication: NewebCommunication;
  private readonly logger: Logger;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    communication: NewebCommunication,
    websocketConnection: NewebWebsocketConnection,
    httpConnection: NewebHttpConnection,
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.communication = communication;
    this.engineId = communication.engineId;
    this.websocketConnection = websocketConnection;
    this.httpConnection = httpConnection;
    this.logger = this.contextManager.getLogger(this);
    this.httpEmitter = this.httpConnection.requestHandler.bind(this.httpConnection);
  }

  public emit<T extends NewebEventActionType>(message: NewebMessage<T>): NewebCommunicationResult | undefined {
    return this.communication.emit(message);
  }

  public exposedMethods(): RemoteConnection["methods"] {
    const methods:RemoteConnection["methods"]={[this.engineId]:this.communication.hostMethods};
    for (const [id,items] of Object.entries(this.communication.remoteMethods)) if(isEngineId(id)&&this.communication.threads.has(id)) methods[id]=items;
    return methods;
  }

  public async callExposedMethod(command: CallMethodAction,target: UUIDDef = this.engineId): Promise<{data?: unknown,error?: string[]}> {
    const methods=target===this.engineId?this.communication.hostMethods:this.communication.threads.has(target)?this.communication.remoteMethods[target]:undefined;
    if (!this.isHost || !methods?.[command.method]) return {error:["Method not exposed"]};
    const result=this.communication.emit({from:this.engineId,to:target,command});
    if (!result) return {error:["Method dispatch failed"]};
    return await result.onComplete();
  }

  public router<T extends NewebEventActionType>(message: NewebMessage<T>): boolean {
    if (this.isHost) {
      return this.onHostMessage(message);
    } else if (this.isClient) {
      return this.onClientMessage(message);
    }
    return false;
  }


  public configureGuard(config: NewebConfig) {
    this.logger.debug("Connecting as host");
    this.hostGuards = new Map((config.hostConfig?.guards ?? []).map(guard=>[guard.engineId,guard]));
  }

  public addWebSocket(websocket: WebSocket, engineId: UUIDDef) {
    this.websocketConnection.addWebSocket(websocket, engineId);
  }

  public clientGuard(connection: HostConnectionGuard): boolean {
    if (this.guardActive) {
      return this.checkClient(connection);
    }
    return true;
  }

  private checkClient(client: HostConnectionGuard): boolean {
    if (!client.engineId) {
      this.logger.warn("RPC connection failed: missing client engine ID", client);
      return false;
    }
    return this.hostGuards?.has(client.engineId) ?? false;
  }

  private connectToHost() {
    this.logger.debug("Connecting as client");
    if (this.hostWsUrl) {
      this.websocketConnection.init();
    } else if (this.hostUrl) {
      this.httpConnection.init();
    }
  }

  private onHostMessage<T extends NewebEventActionType>(message: NewebMessage<T>): boolean {
    const to=message.to;
    if (!this.isHost || !isEngineId(to) || !this.clients.has(to)) return false;
    if (this.websocketConnection.clients.has(to)) {
      this.websocketConnection.sendEventToClient(message,to);
      return true;
    }
    return false;
  }

  private onClientMessage<T extends NewebEventActionType>(message: NewebMessage<T>): boolean {
    if (!isEngineId(message.to)) return false;
    if (this.hostWsUrl) {
      if (!this.websocketConnection.supportsHostTarget(message.to)) return false;
      return this.websocketConnection.sendEventToHost(message);
    }
    if (!this.httpConnection.supportsHostTarget(message.to)) return false;
    if (this.hostUrl && message.sync !== undefined) {
      const sync=message.sync;
      const result=this.communication.results.get(sync);
      if (!result) return false;
      void this.httpConnection.sendEvent(message).then(response=>{
        if (response) this.communication.emit({...response,to:message.from});
        else {
          this.communication.emit({from:this.engineId,to:message.from,sync,command:{action:"result",resultAction:"callMethod",data:undefined,errors:["HTTP request failed or response correlation invalid"]}});
        }
      }).catch(error=>{
        this.communication.emit({from:this.engineId,to:message.from,sync,command:{action:"result",resultAction:"callMethod",data:undefined,errors:[String(error)]}});
      });
      return true;
    }
    return false;
  }
}
