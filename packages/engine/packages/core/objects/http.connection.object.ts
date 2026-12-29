import type {
  NewebContextManager,
  NewebObject,
  NewebRpcFactory,
  Logger,
  HostConnectionGuard,
  UUIDDef,
  NewebMessage,
  NewebEventSync,
  NewebCommunicationResult,
  NewebEventActionType,
  RemoteConnection,
  NewebServerClientCommunication,
} from "./../index.d.ts";

export class NewebHttpConnection implements NewebObject {
  public static objectName: string = "NewebHttpConnection";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebHttpConnection.objectName;
  }

  get httpInterceptor() {
    return this.communication.httpInterceptor;
  }

  public readonly header = {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "*",
      "Access-Control-Allow-Methods": "*",
    },
  };

  public readonly sendResponse = async (request: Request, response: Response): Promise<Response> => {
    if (this.httpInterceptor) {
      return this.httpInterceptor(request, response);
    }
    return response;
  };

  public readonly requestHandler = async (request: Request): Promise<Response> => {
    try {
      switch (request.method) {
        case "OPTIONS":
          if (this.httpInterceptor) {
            return this.httpInterceptor(request, new Response(null, this.header));
          }
          return new Response(null, this.header);
        case "POST": {
          const body: {
            from: UUIDDef;
            command: {
              sync?: NewebEventSync;
            }
          } = await request.json();
          if (!this.communication.clients.has(body.from)) {
            return this.sendResponse(request, new Response(null, { status: 405 }));
          }
          const result = this.communication.emit(body as unknown as NewebMessage<any>);
          let response = this.responseFromResult(result);
          if (response) {
            return this.sendResponse(request, response);
          }
          await result.onComplete();
          response = this.responseFromResult(result);
          if (response) {
            return this.sendResponse(request, response);
          }
          return this.sendResponse(request, new Response(null, { status: 500 }));
        }
        case "GET": {
          const url = new URL(request.url);
          const params = url.searchParams;
          if (!params) {
            return this.sendResponse(request, new Response(null, { status: 405 }));
          }
          let client: HostConnectionGuard = {
            engineId: params.get("engineId") as UUIDDef,
          };
          if (!client || !client.engineId) {
            return this.sendResponse(request, new Response(null, { status: 405 }));
          }
          const valid = this.communication.clientGuard(client);
          if (!valid) {
            this.logger.warn("[guard-block]", request);
            return this.sendResponse(request, new Response(null, { status: 405 }));
          }
          this.communication.clients.set(client.engineId, Date.now());
          let methods = { ...this.rpcFactory.remoteMethods };
          methods[this.communication.engineId] = this.rpcFactory.hostMethods;
          return this.sendResponse(request, new Response(JSON.stringify({
            engineId: this.communication.engineId,
            methods
          }), this.header));
        }
        default:
          return this.sendResponse(request, new Response(null, { status: 405 }));
      }
    } catch (e) {
      this.logger.warn(`❌  failed to load`, request.url, e);
      return this.sendResponse(request, new Response("File Not Found", { status: 404 }));
    }
  };

  public readonly name: string;
  public readonly id: number = 0;

  public communication: NewebServerClientCommunication;
  public isConnected = false;

  private initilizing = false;
  private hostId: UUIDDef;

  private readonly contextManager: NewebContextManager;
  private readonly rpcFactory: NewebRpcFactory;
  private readonly logger: Logger;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    rpcFactory: NewebRpcFactory,
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.rpcFactory = rpcFactory;
    this.name = this.contextManager.threadName;
    this.rpcFactory = rpcFactory;
    this.logger = this.contextManager.getLogger(this);
  }

  init() {
    if (this.initilizing) return;
    this.initilizing = true;
    try {
      this.connectToHost();
      this.isConnected = true;
    } catch (error) {
      this.logger.error(`Failed to initialize Http Connection`, error);
      this.initilizing = false;
      this.isConnected = false;
    }
  }

  public async sendEvent<T extends NewebEventActionType>(message: NewebMessage<T>) {
    const request = this.createRequest(message.command);
    return fetch(request).then(async response => {
      if (!response.ok) {
        this.logger.warn(`Failed to send event to host`, message);
      }
      const data: NewebMessage<T> = await response.json();
      return data;
    }).catch(error => {
      this.logger.error(`Error sending event to host`, error);
    });
  }


  private createRequest<T extends NewebEventActionType>(command: NewebMessage<T>["command"]) {
    return new Request(this.communication.hostUrl, {
      method: "POST",
      body: JSON.stringify({
        from: this.communication.engineId,
        to: this.hostId,
        command: { ...command }
      }),
    });
  }


  private responseFromResult(result: NewebCommunicationResult): Response | undefined {
    if (result.state === "completed") {
      return new Response(JSON.stringify(result.data), this.header);
    }
    if (result.state === "failed") {
      return new Response(JSON.stringify(result.errors), this.header);
    }
    return;
  }

  private async connectToHost() {
    const hostUrl = this.communication.hostUrl;
    if (!hostUrl) return;
    this.initilizing = false;
    try {
      if (!this.hostId) {
        const params = new URLSearchParams({
          engineId: this.communication.engineId,
        });
        const hostData = await fetch(`${hostUrl}?${params.toString()}`);
        if (hostData.ok) {
          const data: { engineId: UUIDDef, methods: RemoteConnection } = await hostData.json();
          this.hostId = data.engineId;
          this.communication.hostId = data.engineId;
          this.rpcFactory.remoteMethods = { ...this.rpcFactory.remoteMethods, ...data.methods };
          this.rpcFactory.methodsFromHost = data.methods;
          
          this.logger.debug("Fetched host ID", this.hostId);
        } else {
          this.logger.warn("Failed to fetch host ID", hostData);
          return;
        }
      }
    } catch (error) {
      this.logger.error("Failed to fetch host methods", error);
    }
  }
}
