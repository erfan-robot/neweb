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
    call: async <T>(method: CreateRpcParams, params?: unknown, config?: CreateRpcCallConfig) => {
      const target = this.rpcFactory.getMethod(this.methodFromBuilder(method), config ?? this.config);
      if (!target) {
        this.logger.warn(`RPC method not found`, method, config);
        return undefined;
      }
      return await target.call<T>(params);
    },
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

  async call<T>(params?: unknown, config?: CreateRpcCallConfig): Promise<T | undefined> {
    const methodMeta = this.rpcFactory.getMethod(this.method, config ?? this.config);
    if (!methodMeta) {
      this.logger.warn(`RPC method not found`, this.method, config);
      return undefined;
    }
    return await methodMeta.call<T>(params);
  }

  callSync<T>(params?: unknown, config?: CreateRpcCallConfig): T | undefined {
    const methodMeta = this.rpcFactory.getMethod(this.method, config ?? this.config);
    if (!methodMeta || methodMeta.isAsync || methodMeta.connection !== "local") {
      this.logger.warn(`RPC method is missing, async or remote`, this.method, config);
      return undefined;
    }
    return methodMeta.callSync(params) as T | undefined;
  }
}
