import type {
  NewebContextManager,
  Logger,
  Observable,
  ResourceDataDefInline,
  NewebResourceDefFactory,
  NewebObject,
  ComponentConfiguration
} from "./../index.d.ts";

export class NewebResource implements NewebObject {
  public static objectName: string = "NewebResource";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebResource.objectName;
  }

  public mainResource: ResourceDataDefInline;
  public readonly resources: Map<string | number, ResourceDataDefInline> = new Map();
  public readonly config: ComponentConfiguration | undefined;
  public readonly id: number = 0;

  public observable: Observable<unknown>;
  private logger: Logger;
  private contextManager: NewebContextManager;
  private resourceDefFactory: NewebResourceDefFactory;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    resourceDefFactory: NewebResourceDefFactory,
    observable: Observable<unknown>,
    config?: ComponentConfiguration,
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.resourceDefFactory = resourceDefFactory;
    this.config = config;
    this.observable = observable;
    this.logger = this.contextManager.getLogger(this);
  }

  add(def: ResourceDataDefInline) {
    if (def.id) {
      this.resources.set(def.id, def);
    } else {
      this.mainResource = def;
    }
    return def;
  }

  update(data: unknown) {
    this.observable.emit(data as any);
  }
}
