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
  NewebEventSync,
} from "./../index.d.ts";

import {isEngineId,isHostMethodResponse,isRpcCallMessage,isRpcResultMessage} from "../thread/event.type.ts";

export type WebsocketEventMessageType = "message" | "connect" | "disconnect";

export class NewebWebsocketConnection implements NewebObject {
  public static objectName: string = "NewebWebsocketConnection";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebWebsocketConnection.objectName;
  }
  
  private _communication?: NewebServerClientCommunication;
  set communication(value: NewebServerClientCommunication) { this._communication=value; }
  get communication(): NewebServerClientCommunication {
    if (!this._communication) throw new Error("WebSocket communication has not been attached");
    return this._communication;
  }
  public isConnected = false;
  
  public readonly clients: Map<UUIDDef, WebSocket> = new Map();
  public readonly name: string;
  public readonly id: number = 0;

  public readonly websocketInterceptors: Map<WebsocketEventMessageType, Set<(websocket: WebSocket, event: Event) => Event>> = new Map();

  private readonly pending = new Set<NewebEventSync>();
  private connectionAttempt?: Promise<boolean>;

  private readJson(event: MessageEvent): unknown {
    if (typeof event.data!=="string" || event.data.length>65536) return undefined;
    try { return JSON.parse(event.data); } catch { return undefined; }
  }

  private readonly onHostMessage = (event: MessageEvent) => {
    const value=this.readJson(event);
    if (!isRpcResultMessage(value) || value.from!==this.communication.hostId || value.to!==this.communication.engineId || !this.pending.has(value.sync)) return;
    this.pending.delete(value.sync);
    this.communication.emit(value);
  };

  private onopen(websocket: WebSocket, event: Event) {
    for (const interceptor of this.websocketInterceptors.get("connect") ?? []) event=interceptor(websocket,event);
    if (!this.clientMap.has(websocket)) { websocket.close(1008,"unknown client"); return; }
    websocket.send(JSON.stringify({engineId:this.communication.engineId,methods:this.communication.exposedMethods()}));
  }

  private onclose(websocket: WebSocket, event: Event) {
    for (const interceptor of this.websocketInterceptors.get("disconnect") ?? []) event=interceptor(websocket,event);
    const id=this.clientMap.get(websocket);
    if (id) {
      this.clientMap.delete(websocket);
      if (this.clients.get(id)===websocket) {this.clients.delete(id);this.communication.clients.delete(id);}
    }
  }

  private async onmessage(websocket: WebSocket, event: MessageEvent) {
    let next:Event=event;
    for (const interceptor of this.websocketInterceptors.get("message") ?? []) next=interceptor(websocket,next);
    const clientId=this.clientMap.get(websocket);
    const value=next instanceof MessageEvent?this.readJson(next):undefined;
    if (!clientId || !this.communication.clientGuard({engineId:clientId}) || !isRpcCallMessage(value) || value.from!==clientId || !isEngineId(value.to)) {
      websocket.close(1008,"invalid RPC message");return;
    }
    const result=await this.communication.callExposedMethod(value.command,value.to);
    if (websocket.readyState===WebSocket.OPEN) websocket.send(JSON.stringify({from:this.communication.engineId,to:clientId,sync:value.sync,command:{action:"result",resultAction:"callMethod",data:result.data,errors:result.error}}));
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
    if (!this.communication.isHost || !isEngineId(engineId) || !this.communication.clientGuard({engineId})) {
      if (websocket.readyState===WebSocket.CONNECTING) websocket.onopen=()=>websocket.close(1008,"guard rejected");
      else websocket.close(1008,"guard rejected");
      return;
    }
    const previous=this.clients.get(engineId);
    if (previous) previous.close();
    this.clients.set(engineId,websocket);this.clientMap.set(websocket,engineId);
    this.communication.clients.set(engineId,Date.now());
    websocket.onopen=this.onopen.bind(this,websocket);
    websocket.onclose=this.onclose.bind(this,websocket);
    websocket.onmessage=(event)=>{void this.onmessage(websocket,event).catch(()=>websocket.close(1011,"RPC failed"));};
  }

  init() {
    if (this.hostConnection || this.initilizing || !this.communication.hostWsUrl) return;
    this.initilizing=true;
    this.connectionAttempt=new Promise<boolean>(resolve=>{
      let timer:ReturnType<typeof setTimeout>|undefined;
      const finish=(ok:boolean)=>{if(timer!==undefined)clearTimeout(timer);this.initilizing=false;resolve(ok);};
      try {
        const hostWsUrl=this.communication.hostWsUrl;
        if (!hostWsUrl) {finish(false);return;}
        const url=new URL(hostWsUrl);url.searchParams.set("engineId",this.communication.engineId);
        const ws=new WebSocket(url);this.hostConnection=ws;
        timer=setTimeout(()=>{ws.close();finish(false);},3000);
        ws.onmessage=(event)=>{
          const data=this.readJson(event);
          if (!isHostMethodResponse(data)){ws.close(1008,"invalid handshake");finish(false);return;}
          this.communication.hostId=data.engineId;
          this.rpcFactory.remoteMethods={...this.rpcFactory.remoteMethods,...data.methods};
          this.rpcFactory.methodsFromHost=data.methods;
          this.isConnected=true;ws.onmessage=this.onHostMessage;finish(true);
        };
        ws.onclose=()=>{this.failPending("WebSocket disconnected");this.isConnected=false;if(this.hostConnection===ws)this.hostConnection=null;finish(false);};
        ws.onerror=()=>{this.isConnected=false;finish(false);};
      } catch(error){this.logger.error("Failed to initialize WebSocket",error);this.hostConnection=null;finish(false);}
    });
  }

  async whenReady():Promise<boolean> {if(!this.isConnected&&!this.connectionAttempt)this.init();return this.isConnected||await this.connectionAttempt===true;}
  supportsHostTarget(target:UUIDDef):boolean {return target===this.communication.hostId||!!this.rpcFactory.methodsFromHost[target];}
  private failPending(reason:string) {for(const sync of this.pending)this.communication.emit({from:this.communication.engineId,to:this.communication.engineId,sync,command:{action:"result",resultAction:"callMethod",data:undefined,errors:[reason]}});this.pending.clear();}

  sendEventToClient<T extends NewebEventActionType>(message: NewebMessage<T> | NewebEventResult, engineId: UUIDDef) {
    const client = this.clients.get(engineId);
    if (client) {
      client.send(JSON.stringify(message));
    }
  }

  sendEventToHost<T extends NewebEventActionType>(message: NewebMessage<T>): boolean {
    const ws=this.hostConnection;
    if (!this.isConnected || ws?.readyState!==WebSocket.OPEN || !isRpcCallMessage(message)) return false;
    const sync=message.sync;
    this.pending.add(sync);
    const result=this.contextManager.communication.results.get(sync);
    void result?.onComplete().then(()=>this.pending.delete(sync));
    ws.send(JSON.stringify({...message,from:this.communication.engineId}));
    return true;
  }

  close() {
    this.failPending("WebSocket shutdown");
    this.hostConnection?.close();
    this.hostConnection=null;
    this.isConnected=false;
    this.connectionAttempt=undefined;
    for(const ws of this.clients.values())ws.close();
    for(const id of this.clients.keys())this.communication.clients.delete(id);
    this.clients.clear();this.clientMap.clear();
  }
}
