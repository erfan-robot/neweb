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

  public handlerRemote?: (method: MethodObject, params?: unknown) => PromiseLike<unknown> | undefined;
  public handlerLocal?: (params?: unknown) => unknown;

  constructor(id: number, name: MethodSelector) {
    this.id = id;
    this.selector = name;
    const pos = name.lastIndexOf("@");
    const component = name.slice(0, pos);
    if (pos < 0 || !isMainSelector(component)) throw new Error(`Invalid method selector: ${name}`);
    this.component = component;
    this.name = name.slice(pos + 1);
  }

  async call<T = unknown>(params: unknown): Promise<T | undefined> {
    if (this.connection === "local") {
      return this.callLocal<T>(params);
    }
    if (this.connection !== "remote") return undefined;
    return await this.handlerRemote?.(this, params) as T | undefined;
  }

  callSync(params: unknown) {
    if (this.isAsync || this.connection !== "local") return;
    if (!this.handlerLocal) return;
    return this.handlerLocal(params);
  }

  private async callLocal<T>(params: unknown): Promise<T | undefined> {
    return await this.handlerLocal?.(params) as T | undefined;
  }
}

function isMainSelector(value: string): value is ComponentSelectorMain {
  return value.endsWith("::default");
}
