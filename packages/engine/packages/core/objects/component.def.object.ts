import type {
  ComponentDef,
  NewebContextManager,
  NewebPath,
  NewebObject,
} from "./../index.d.ts";
export class NewebComponentDef implements NewebObject {
  public static objectName: string = "NewebComponentDef";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebComponentDef.objectName;
  }

  get runtime() {
    return this.componentDef.config?.runtime;
  }

  get scope() {
    return this.componentDef.config?.scope;
  }

  get componentDefName() {
    return this.componentDef.component;
  }

  public readonly selector: string;
  public readonly name: string;
  public readonly componentDef: ComponentDef;
  public readonly path: NewebPath;
  public readonly id: number = 0;
  public readonly uid: string | number | undefined;

  private contextManager: NewebContextManager;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    componentDef: ComponentDef,
    path: NewebPath
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.componentDef = componentDef;
    const component = componentDef.component;
    if (typeof component === "string") {
      this.name = component;
      this.selector = component;
    } else {
      this.name = this.contextManager.nameFromNamespace(component.name, component.namespace, "component");
      if (component.child) {
        this.selector = `${this.name}::select(${component.child})`;
      } else {
        this.selector = `${this.name}::default`;
      }
    }
    this.path = path;
    this.uid = componentDef.uid;
  }
}
