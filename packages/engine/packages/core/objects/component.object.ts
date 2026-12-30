import type {
  NewebObject,
  SerializedComponentInfo,
  ComponentConfiguration,
  NamespaceDef,
  NewebComponent,
  Runtime,
  VersionDef,
  Observable,
  ScopeDef,
  NewebScene,
  NewebEntity,
  NewebComponentDef,
  NewebComponentMeta
} from "./../index.d.ts";


export type ResourceReferenceType = "input" | "event" | "signal" | "resource"

export class NewebComponentObject implements NewebObject {

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return this.name ?? "NewebComponentObject";
  }

  public resources: Map<number, { type: ResourceReferenceType, ref: Observable, scope: ScopeDef }> | undefined;

  public version?: VersionDef;
  public componentConstructor?: NewebComponent;
  public componentType?: "function" | "AsyncFunction" | "Class";
  public constructorName?: string;
  public namespace?: NamespaceDef;
  public config?: ComponentConfiguration;
  public runtime?: Runtime;
  public info?: SerializedComponentInfo;
  public scene?: NewebScene;
  public entity?: NewebEntity;
  public componentMeta?: NewebComponentMeta;
  public componentDef?: NewebComponentDef;

  public name?: string;
  public uid: string | number | undefined;
  public readonly id: number = 0;


  public ready = false;
  public lazy = {
    onInit: false,
    onReady: false,
    onDestroy: false,
  };
  public onInit: (() => void | PromiseLike<unknown>) | undefined;
  public onReady: (() => void | PromiseLike<unknown>) | undefined;
  public onDestroy: (() => void | PromiseLike<unknown>) | undefined;

  public parent: NewebComponentObject | undefined;
  public childComponents: Map<number, NewebComponentObject> | undefined;
  public ref: unknown;

  constructor(id: number) {
    this.id = id;
  }

}
