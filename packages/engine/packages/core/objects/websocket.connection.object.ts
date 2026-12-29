import type {
  NewebContextManager,
  NewebObject,
  NewebRpcFactory,
  Logger,
  NewebMessage,
  UUIDDef,
  RemoteConnection,
  NewebServerClientCommunication,
  NewebEventActionType,
  NewebEventResultAction,
  NewebEventResult,
} from "./../index.d.ts";

export type WebsocketEventMessageType = "message" | "connect" | "disconnect";

export class NewebWebsocketConnection implements NewebObject {
  public static objectName: string = "NewebWebsocketConnection";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebWebsocketConnection.objectName;
  }
  
  public communication: NewebServerClientCommunication;
  public isConnected = false;
  
  public readonly clients: Map<UUIDDef, WebSocket> = new Map();
  public readonly name: string;
  public readonly id: number = 0;

  public readonly websocketInterceptors: Map<WebsocketEventMessageType, Set<(websocket: WebSocket, event: Event) => Event>> = new Map();

  private readonly onHostMessage = (event: MessageEvent) => {
    this.logger.debug(`WebSocket message received`, event);
    return this.communication.emit(JSON.parse(event.data));
  };

  private onopen(websocket: WebSocket, event: Event) {
    this.logger.debug(`WebSocket connected`, websocket);
    const interceptors = this.websocketInterceptors.get("connect");
    if (interceptors) {
      for (const interceptor of interceptors) {
        event = interceptor(websocket, event as Event) as MessageEvent;
      }
    }
    if (!this.clientMap.has(websocket)) {
      this.logger.warn(`WebSocket already exists for engineId: ${this.clientMap.get(websocket)}`);
    } else {
      let methods = { ...this.rpcFactory.remoteMethods };
      methods[this.communication.engineId] = this.rpcFactory.hostMethods;
      websocket.send(JSON.stringify({
        engineId: this.communication.engineId,
        methods
      }));
    }
  }

  private onclose(websocket: WebSocket, event: Event) {
    this.logger.debug(`WebSocket disconnected`, websocket, event);
    const interceptors = this.websocketInterceptors.get("disconnect");
    if (interceptors) {
      for (const interceptor of interceptors) {
        event = interceptor(websocket, event as Event) as MessageEvent;
      }
    }
    const engineId = this.clientMap.get(websocket);
    if (engineId) {
      this.clients.delete(engineId);
      this.clientMap.delete(websocket);
      this.communication.clients.delete(engineId);
      this.logger.debug(`WebSocket clients`, this.clients.keys());
    }
  }

  private onmessage(websocket: WebSocket, event: MessageEvent) {
    if (!websocket) return;
    const interceptors = this.websocketInterceptors.get("message");
    if (interceptors) {
      for (const interceptor of interceptors) {
        event = interceptor(websocket, event as Event) as MessageEvent;
      }
    }
    this.communication.emit(JSON.parse(event.data));
  }

  private contextManager: NewebContextManager;
  private rpcFactory: NewebRpcFactory;
  private clientMap: Map<WebSocket, UUIDDef> = new Map();
  private hostConnection: WebSocket | null = null;
  private logger: Logger;
  private initilizing = false;

  constructor(id: number, contextManager: NewebContextManager, rpcFactory: NewebRpcFactory) {
    this.id = id;
    this.contextManager = contextManager;
    this.name = this.contextManager.threadName;
    this.rpcFactory = rpcFactory;
    this.logger = this.contextManager.getLogger(this);
  }

  addInterceptor(type: WebsocketEventMessageType, interceptor: (websocket: WebSocket, event: Event) => Event) {
    let interceptors = this.websocketInterceptors.get(type);
    if (!interceptors) {
      interceptors = new Set();
      this.websocketInterceptors.set(type, interceptors);
    }
    interceptors.add(interceptor);
  }

  addWebSocket(websocket: WebSocket, engineId: UUIDDef) {
    let client = this.clients.get(engineId);
    if (client) {
      client.close();
    }
    this.clients.set(engineId, websocket);
    this.clientMap.set(websocket, engineId);
    this.communication.clients.set(engineId, Date.now());
    this.logger.debug(`WebSocket clients`, this.clients.keys());
    websocket.onopen = this.onopen.bind(this, websocket);
    websocket.onclose = this.onclose.bind(this, websocket);
    websocket.onmessage = this.onmessage.bind(this, websocket);
  }

  init() {
    if (this.hostConnection || this.initilizing) return;
    this.initilizing = true;
    try {
      const params = new URLSearchParams({
        engineId: this.communication.engineId!,
      });
      const hostWsUrl = this.communication.hostWsUrl;
      const ws = new WebSocket(`${hostWsUrl}?${params.toString()}`);
      ws.onopen = () => {
        this.isConnected = true;
        this.hostConnection = ws;
      };
      ws.onmessage = (event: MessageEvent) => {
        const data: { engineId: UUIDDef, methods: RemoteConnection } = JSON.parse(event.data);
        this.communication.hostId = data.engineId;
        this.rpcFactory.remoteMethods = { ...this.rpcFactory.remoteMethods, ...data.methods };
        this.rpcFactory.methodsFromHost = data.methods;
        ws.onmessage = this.onHostMessage.bind(this);
      };
      ws.onclose = (event) => {
        this.isConnected = false;
        this.logger.debug(`WebSocket disconnected`, event);
        this.hostConnection?.close();
        this.hostConnection = null;
      };
      ws.onerror = (error) => {
        this.isConnected = false;
        this.logger.error(`WebSocket error: ${error}`);
      };
    } catch (error) {
      this.logger.error(`Failed to initialize WebSocket`, error);
      this.initilizing = false;
      this.hostConnection = null;
      this.isConnected = false;
    }
  }

  sendEventToClient<T extends NewebEventActionType>(message: NewebMessage<T> | NewebEventResult, engineId: UUIDDef) {
    const client = this.clients.get(engineId);
    if (client) {
      client.send(JSON.stringify(message));
    }
  }

  sendEventToHost<T extends NewebEventActionType>(message: NewebMessage<T>) {
    return this.hostConnection?.send(JSON.stringify(message));
  }

  close() {
    this.hostConnection?.close();
    this.hostConnection = null;
    this.isConnected = false;
  }
}
