import type {
  NewebContextManager,
  NewebObject,
  Logger,
  MethodConfiguration,
  CreateRpcCallConfig,
  CreateRpcParams,
  NewebComponentMeta,
  MethodSelector,
  RemoteConnection,
  SerializedMethod,
  MethodUUID,
  UUIDDef,
  RemoteMethodItem,
  NewebServerClientCommunication,
  ComponentSelectorString,
  ComponentSelectorMain,
} from "./../index.ts";
import {
  NewebRrpc,
  isPromiseLike,
  MethodObject,
  isFunction
} from "./../index.ts";

export class NewebRpcFactory implements NewebObject {
  public static objectName: string = "NewebRpcFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebRpcFactory.objectName;
  }

  get hostUrl() {
    return this.communication.hostUrl;
  }

  private _communication?: NewebServerClientCommunication;
  set communication(value: NewebServerClientCommunication) { this._communication = value; }
  get communication(): NewebServerClientCommunication {
    if (!this._communication) throw new Error("RPC communication has not been attached");
    return this._communication;
  }
  public remoteMethods: RemoteConnection["methods"] = {};
  public methodsFromHost: RemoteConnection["methods"] = {};

  public readonly threadName: string;
  public readonly hostMethods: RemoteMethodItem = {};
  public readonly remoteMethodDefaultMap: Map<MethodSelector, MethodObject> = new Map();
  public readonly remoteMethodMap: Map<MethodUUID, MethodObject> = new Map();
  public readonly localMethodMap: Map<MethodUUID, MethodObject> = new Map();
  public readonly knownComponents: Set<NewebComponentMeta> = new Set();
  public readonly id: number = 0;
  public engineId: UUIDDef;

  private contextManager: NewebContextManager;
  private logger: Logger;

  constructor(id: number, contextManager: NewebContextManager) {
    this.id = id;
    this.contextManager = contextManager;
    this.threadName = contextManager.threadName;
    this.logger = contextManager.getLogger(this);
    this.engineId = contextManager.engineId;
  }

  build(method: CreateRpcParams, config?: CreateRpcCallConfig) {
    const rpc = new NewebRrpc(this.contextManager.createId(this), this.contextManager, this, method, config);
    return rpc;
  }

  registerComponentMeta(component: NewebComponentMeta) {
    if (this.knownComponents.has(component)) return;
    for (const method of component.methods ?? []) {
      this.registerMethod(component.selector as ComponentSelectorMain, method.name, method.fn, method.config);
    }
    this.knownComponents.add(component);
  }

  registerRemoteMethod(engineId: UUIDDef, method: MethodSelector, serialized: SerializedMethod) {
    const methodUUID = `${engineId}##${method}` as MethodUUID;
    let methodMeta = this.remoteMethodMap.get(methodUUID);
    if (methodMeta) {
      methodMeta.connection = "remote";
    }
    methodMeta = this.remoteMethodDefaultMap.get(method);
    if (methodMeta && methodMeta.connection === "unconnected") {
      methodMeta.connection = "remote";
      methodMeta.remoteId = engineId;
      this.remoteMethodDefaultMap.delete(method);
    }
  }

  removeRemoteWorker(engineId: UUIDDef): void {
    delete this.remoteMethods[engineId];
    delete this.methodsFromHost[engineId];
    for (const [key, method] of this.remoteMethodMap) {
      if (method.remoteId !== engineId) continue;
      method.connection = "unconnected";
      method.remoteId = undefined;
      // Only a cached default can be rebound to a future worker; an explicit
      // identity must never resolve to a different engine.
      if (key === `${this.engineId}##${method.selector}`) {
        this.remoteMethodDefaultMap.set(method.selector, method);
      } else {
        this.remoteMethodMap.delete(key);
      }
    }
  }

  private registerMethod(
    component: ComponentSelectorMain,
    method: string,
    fn: (params?: unknown) => unknown,
    config?: MethodConfiguration
  ): MethodObject | undefined {
    const scope = config?.scope || "both";
    if (scope === "host" && !this.communication.isHost) {
      return;
    } else if (scope === "client" && this.communication.isHost) {
      return;
    }
    const methodSelector: MethodSelector = `${component}@${this.contextManager.nameParser(method)}`;
    const methodUUID: MethodUUID = `${this.engineId}##${methodSelector}`;
    const foundedMethod = this.localMethodMap.get(methodUUID);
    if (foundedMethod) {
      this.logger.debug(`RPC method already registered`, methodSelector);
      return foundedMethod;
    }
    const methodMeta = new MethodObject(this.contextManager.createId(this), methodSelector);
    methodMeta.handlerLocal = fn;
    methodMeta.connection = "local";
    methodMeta.tools = config?.tools;
    methodMeta.name = method;
    methodMeta.component = component;
    let typeDetected = false;
    if (isFunction(fn)) {
      typeDetected = true;
    }
    if (isPromiseLike(fn)) {
      methodMeta.isAsync = true;
      typeDetected = true;
    }
    if (!typeDetected) {
      this.logger.warn(`RPC method type must be function or async function`, method);
      return;
    }
    this.localMethodMap.set(methodUUID, methodMeta);
    if (scope === "host" || scope === "both") {
      this.hostMethods[methodSelector] = methodMeta.serialized;
    }
    const foundedRemoteMethod = this.remoteMethodMap.get(`${this.engineId}##${methodSelector}` as MethodUUID);
    if (foundedRemoteMethod) {
      if (foundedRemoteMethod.connection === "remote") {
        this.logger.debug(`RPC method will replaced with local one`, foundedRemoteMethod);
      }
      if (foundedRemoteMethod.connection === "unconnected" || foundedRemoteMethod.connection === "remote") {
        foundedRemoteMethod.connection = "local";
        foundedRemoteMethod.remoteId = undefined;
        foundedRemoteMethod.handlerRemote = undefined;
        foundedRemoteMethod.handlerLocal = fn;
        return;
      }
    }
    return methodMeta;
  }

  private async callRemoteMethod(method: MethodObject, params: unknown, engineId: UUIDDef) {
    try {
      if (method.connection === "unconnected") {
        this.logger.warn(`RPC method is unconnected`, method);
        return;
      }
      if (method.connection === "local") {
        const localMethod = this.localMethodMap.get(`${engineId}##${method.selector}` as MethodUUID);
        if (!localMethod) {
          this.logger.warn(`RPC method not found`, method);
          return;
        }
        if (localMethod.isAsync) {
          return await localMethod.call(params);
        } else {
          return localMethod.call(params);
        }
      }
      if (!method.remoteId) {
        this.logger.warn(`RPC method is not connected to a remote`, method);
        return;
      }
      const communication = this.contextManager.communication;
      const request = communication.emit<"callMethod">({
        from: communication.engineId,
        to: method.remoteId,
        command: {
          action: "callMethod",
          method: method.selector,
          params
        }
      });
      if (!request) throw new Error("RPC request could not be routed");
      const result = await request.onComplete();
      if (request.stage === "failed") {
        this.logger.error(`RPC call failed`, method, params, result.error);
      } else {
        return result.data;
      }
    } catch (e) {
      this.logger.error(`RPC call failed`, method, params, e);
    }
  }

  private createRemoteMethod(method: MethodSelector, engineId: UUIDDef) {
    const callFunction = async (methodObject: MethodObject, params: unknown) => this.callRemoteMethod(methodObject, params, engineId);
    const methodMeta = new MethodObject(this.contextManager.createId(this), method);
    methodMeta.handlerRemote = callFunction;
    methodMeta.isAsync = true;
    methodMeta.remoteId = engineId;
    if (this.remoteMethods[engineId]?.[method]) {
      methodMeta.connection = "remote";
    }
    return methodMeta;
  }

  getMethod(name: MethodSelector, config?: CreateRpcCallConfig): MethodObject | undefined {
    const parsedName = this.contextManager.nameParser(name) as MethodSelector;
    if (config?.local) return this.localMethodMap.get(`${this.engineId}##${parsedName}`);
    if (config?.engineId) {
      let remoteMethod = this.remoteMethodMap.get(`${config.engineId}##${parsedName}` as MethodUUID);
      if (remoteMethod) return remoteMethod;
      remoteMethod = this.createRemoteMethod(parsedName, config.engineId as UUIDDef);
      this.remoteMethodMap.set(`${config.engineId}##${parsedName}` as MethodUUID, remoteMethod);
      return remoteMethod;
    } else {
      let remoteMethod = this.localMethodMap.get(`${this.engineId}##${parsedName}`);
      if (remoteMethod) return remoteMethod;
      remoteMethod = this.remoteMethodMap.get(`${this.engineId}##${parsedName}`);
      if (remoteMethod) return remoteMethod;
      let engineId = this.findMethod(parsedName);
      remoteMethod = this.createRemoteMethod(parsedName, engineId ?? this.engineId);
      if (!engineId) {
        remoteMethod.remoteId = undefined;
      }
      this.remoteMethodMap.set(`${this.engineId}##${parsedName}` as MethodUUID, remoteMethod);
      this.remoteMethodDefaultMap.set(parsedName, remoteMethod);
      return remoteMethod;
    }
  }

  private findMethod(name: MethodSelector): UUIDDef | undefined {
    for (const [engineId, methods] of Object.entries(this.remoteMethods)) {
      if (isUUID(engineId) && methods[name]) return engineId;
    }
  }
}
function isUUID(value: string): value is UUIDDef {
  return /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
}
