import type {
  NewebContextManager,
  NewebObject,
  NewebRpcFactory,
  Logger,
  CreateRpcCallConfig,
  CreateRpcParams,
  MethodSelector,
  NewebEventResult,
  ComponentSelectorMain
} from "./../index.d.ts";

export class NewebRrpc implements NewebObject {
  public static objectName: string = "NewebRrpc";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebRrpc.objectName;
  }

  public readonly method: MethodSelector;
  public readonly id: number = 0;
  public readonly config: CreateRpcCallConfig | undefined | never;
  public readonly methodFromBuilder = (method: CreateRpcParams): MethodSelector => {
    if (typeof method !== "string") {
      const componentName = this.contextManager.nameFromNamespace(method.component, method.namespace, "method");
      let methodString: MethodSelector;
      if (componentName.endsWith("::default")) {
        methodString = `${componentName as ComponentSelectorMain}@${this.contextManager.nameParser(method.method)}`;
      } else {
        methodString = `${componentName}::default@${this.contextManager.nameParser(method.method)}`;
      }
      return methodString;
    }
    return method;
  };

  public readonly builder = {
    build: (method: CreateRpcParams) => {
      return new NewebRrpc(
        this.contextManager.createId(this),
        this.contextManager,
        this.rpcFactory,
        method,
        this.config,
      );
    },
    call: async <T>(method: CreateRpcParams, config?: CreateRpcCallConfig) => {
      const methodString = this.methodFromBuilder(method);
      const methodMeta = this.rpcFactory.getMethod(methodString, config);
      if (methodMeta) {
        if (methodMeta.isAsync) {
          return await methodMeta.call(config) as T;
        }
        return methodMeta.call(config) as T;
      } else {
        this.logger.warn(`RPC method not found`, this.method, config);
      }
    }
  };

  private contextManager: NewebContextManager;
  private rpcFactory: NewebRpcFactory;
  private logger: Logger;

  constructor(id: number, contextManager: NewebContextManager, rpcFactory: NewebRpcFactory, method: CreateRpcParams, config?: CreateRpcCallConfig) {
    this.id = id;
    this.contextManager = contextManager;
    this.rpcFactory = rpcFactory;
    this.config = config;
    this.method = this.methodFromBuilder(method);
    this.logger = this.contextManager.getLogger(this);
  }

  async call<T>(config?: CreateRpcCallConfig): Promise<T | undefined> {
    const methodMeta = this.rpcFactory.getMethod(this.method, config ?? this.config);
    if (methodMeta) {
      if (methodMeta.connection === "remote") {
        const result = await methodMeta.call<NewebEventResult>(config);
        if (result && result.action === "result") {
          if (result.errors) {
            this.logger.error(`RPC call failed`, this.method, config, result.errors);
          }
          if (result.data) {
            return result.data as T;
          }
        }
        return result as T;
      }
      if (methodMeta.isAsync) {
        return await methodMeta.call(config) as T;
      }
      return methodMeta.call(config) as T;
    } else {
      this.logger.warn(`RPC method not found`, this.method, config);
    }
  }
  
  callSync<T>(config?: CreateRpcCallConfig): T | undefined {
    const methodMeta = this.rpcFactory.getMethod(this.method, config ?? this.config);
    if (methodMeta) {
      if (methodMeta.isAsync) {
        this.logger.warn(`RPC method is async`, this.method, config);
        return;
      }
      return methodMeta.callSync(config) as T;
    } else {
      this.logger.warn(`RPC method not found`, this.method, config);
    }
  }
}
