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

import { isEngineId, isRpcCallMessage, isRpcResultMessage, isHostMethodResponse } from "../thread/event.type.ts";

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
          const body: unknown = await request.json();
          if (!this.communication.isHost || !isRpcCallMessage(body) || !isEngineId(body.to)) {
            return this.sendResponse(request, new Response(null, { status: 400 }));
          }
          if (!this.communication.clients.has(body.from) || !this.communication.clientGuard({ engineId: body.from })) {
            return this.sendResponse(request, new Response(null, { status: 403 }));
          }
          // Allocate an internal correlation ID, independent of untrusted per-client IDs.
          const result = await this.communication.callExposedMethod(body.command,body.to);
          const envelope: NewebMessage<"result"> = {
            from: this.communication.engineId, to: body.from, sync: body.sync,
            command: {action:"result",resultAction:"callMethod",data:result.data,errors:result.error},
          };
          return this.sendResponse(request, new Response(JSON.stringify(envelope), this.header));
        }
        case "GET": {
          const url = new URL(request.url);
          const params = url.searchParams;
          if (!params) {
            return this.sendResponse(request, new Response(null, { status: 405 }));
          }
          const engineId = params.get("engineId");
          if (!this.communication.isHost || !isEngineId(engineId)) {
            return this.sendResponse(request, new Response(null, { status: 405 }));
          }
          const client: HostConnectionGuard = { engineId };
          const valid = this.communication.clientGuard(client);
          if (!valid) {
            this.logger.warn("[guard-block]", request);
            return this.sendResponse(request, new Response(null, { status: 405 }));
          }
          this.communication.clients.set(client.engineId, Date.now());
          const methods = this.communication.exposedMethods();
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

  private _communication?: NewebServerClientCommunication;
  set communication(value: NewebServerClientCommunication) { this._communication=value; }
  get communication(): NewebServerClientCommunication {
    if (!this._communication) throw new Error("HTTP communication has not been attached");
    return this._communication;
  }
  public isConnected = false;

  private initilizing = false;
  private hostId?: UUIDDef;
  private stopped = false;
  private connectionAttempt?: Promise<void>;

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
    if (this.initilizing || this.isConnected) return;
    this.stopped=false;
    this.initilizing=true;
    this.connectionAttempt=this.connectToHost().finally(()=>{this.initilizing=false;});
  }

  async whenReady(): Promise<boolean> {
    if (!this.isConnected && !this.connectionAttempt) this.init();
    await this.connectionAttempt;
    return this.isConnected;
  }

  supportsHostTarget(target: UUIDDef): boolean { return target===this.hostId || !!this.rpcFactory.methodsFromHost[target]; }

  public async sendEvent<T extends NewebEventActionType>(message: NewebMessage<T>): Promise<NewebMessage<"result"> | undefined> {
    const hostUrl=this.communication.hostUrl;
    if (!hostUrl || !this.hostId || !isRpcCallMessage(message)) return;
    try {
      const response=await fetch(hostUrl,{method:"POST",body:JSON.stringify({...message,from:this.communication.engineId}),headers:{"Content-Type":"application/json"},signal:AbortSignal.timeout(3000)});
      if (!response.ok) return;
      const value:unknown=await response.json();
      if (isRpcResultMessage(value) && value.from===this.hostId && value.to===this.communication.engineId && value.sync===message.sync) return value;
      this.logger.warn("Invalid correlated HTTP response", message);
    } catch (error) { this.logger.error("Error sending event to host",error); }
  }

  private async connectToHost() {
    const hostUrl=this.communication.hostUrl;
    if (!hostUrl) return;
    try {
      const url=new URL(hostUrl);url.searchParams.set("engineId",this.communication.engineId);
      const response=await fetch(url,{signal:AbortSignal.timeout(3000)});
      if (!response.ok || this.stopped) return;
      const data:unknown=await response.json();
      if (this.stopped || !isHostMethodResponse(data)) return;
      this.hostId=data.engineId;
      this.communication.hostId=data.engineId;
      this.rpcFactory.remoteMethods={...this.rpcFactory.remoteMethods,...data.methods};
      this.rpcFactory.methodsFromHost=data.methods;
      this.isConnected=true;
    } catch (error) { this.logger.error("Failed to fetch host methods",error); }
  }

  close() {
    this.stopped=true;
    this.isConnected=false;
    this.hostId=undefined;
    this.connectionAttempt=undefined;
  }
}
