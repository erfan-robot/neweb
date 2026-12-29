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
} from "./../index.d.ts";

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
  public engineId: UUIDDef | undefined;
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

  public emit: <T extends NewebEventActionType>(message: NewebMessage<T>) => NewebCommunicationResult | undefined;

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
    const guards = config.hostConfig?.guards;
    if (guards) {
      if (!this.hostGuards) {
        this.hostGuards = new Map();
      }
      for (const guard of guards) {
        this.hostGuards.set(guard.engineId, guard);
      }
    }
  }

  public addWebSocket(websocket: WebSocket, engineId: UUIDDef) {
    this.clients.set(engineId, Date.now());
    this.websocketConnection.addWebSocket(websocket, engineId);
  }

  public clientGuard(connection: HostConnectionGuard): boolean {
    if (this.guardActive && this.hostGuards) {
      return this.checkClient(connection);
    }
    return true;
  }

  private checkClient(client: HostConnectionGuard): boolean {
    if (!client.engineId) {
      this.logger.warn("RPC connection failed: missing client engine ID", client);
      return false;
    }
    return this.hostGuards.has(client.engineId);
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
    const to = message.to;
    if (!this.isHost || !this.clients.has(to as UUIDDef)) {
      return false;
    }
    if (this.websocketConnection.clients.has(to as UUIDDef)) {
      this.websocketConnection.sendEventToClient(message, to as UUIDDef);
      return true;
    }
    const sync = message.sync;
    if (sync) {
      const result = this.communication.results.get(sync);
      if (result) {
        this.communication.results.delete(sync);
        result.data = result.data ?? message;
        result.stage = "completed";
      }
      return true;
    }
    return false;
  }

  private onClientMessage<T extends NewebEventActionType>(message: NewebMessage<T>): boolean {
    if (message.to !== this.hostId) return false;
    this.logger.debug(`Routing message to host`, message);
    if (this.hostWsUrl) {
      this.websocketConnection.sendEventToHost(message);
      return true;
    } else if (this.hostUrl) {
      const result = this.communication.results.get(message.sync);
      if (!result) return false;
      this.httpConnection.sendEvent(message).then((resultMessage: NewebMessage<T>) => {
        if (message.from !== this.engineId) return this.communication.emit(message);
        this.communication.results.delete(resultMessage.sync);
        if (resultMessage.command.action !== "result") {
          this.logger.warn(`Received unexpected response from host`, resultMessage);
          return false;
        }
        const command = resultMessage.command as NewebEventResult;
        result.data = result.data ?? command.data;
        result.errors = result.errors ?? command.errors;
        result.stage = "completed";
        return true;
      }).catch(error => {
        this.logger.error(`Error sending event to host`, error);
      });
      return true;
    }
    return false;
  }
};