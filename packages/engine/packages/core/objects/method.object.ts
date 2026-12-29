import type {
  ComponentSelectorMain,
  MethodSelector,
  NewebMethodTools,
  NewebObject,
  SerializedMethod,
  SpecDef,
  UUIDDef
} from "./../index.d.ts";

export class MethodObject implements NewebObject {
  public static objectName: string = "MethodObject";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return MethodObject.objectName;
  }

  get serialized(): SerializedMethod {
    return {
      name: this.name,
      selector: this.selector,
      component: this.component,
      params: this.params,
      returnType: this.returnType,
      tools: this.tools,
    };
  }

  public connection: "remote" | "local" | "unconnected" = "unconnected";
  public remoteId?: UUIDDef;
  public params?: SpecDef;
  public selector: MethodSelector;
  public name: string;
  public component: ComponentSelectorMain;
  public tools?: NewebMethodTools;
  public returnType?: SpecDef;
  public isAsync: boolean = false;

  public readonly id: number = 0;

  public handlerRemote: <T = unknown>(method: MethodObject, params?: unknown) => PromiseLike<T> | undefined;
  public handlerLocal: <T = unknown>(params?: unknown) => PromiseLike<T> | (<T>(params?: unknown) => T) | undefined;

  constructor(id: number, name: MethodSelector) {
    this.id = id;
    this.selector = name;
  }

  async call<T = unknown>(params: unknown): Promise<T | undefined> {
    if (this.connection === "local") {
      return this.callLocal<T>(params);
    }
    return this.handlerRemote ? this.handlerRemote(this, params) : undefined;
  }

  callSync(params: unknown) {
    if (this.isAsync) return;
    if (!this.handlerLocal) return;
    return this.handlerLocal(params);
  }

  private async callLocal<T>(params: unknown): Promise<T | undefined> {
    if (!this.handlerLocal) return;
    if (this.isAsync) {
      return await this.handlerLocal<T>(params) as T;
    }
    return this.handlerLocal<T>(params) as T;
  }
}