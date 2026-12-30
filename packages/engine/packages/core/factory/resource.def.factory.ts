import type {
  NewebObject,
  NewebContextManager,
  Logger,
  NewebResourceFactory,
  ResourceDataDef,
} from "../index.ts";

export class NewebResourceDefFactory implements NewebObject {
  public static objectName: string = "NewebResourceDefFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebResourceDefFactory.objectName;
  }

  public resourceFactory: NewebResourceFactory | undefined;
  public readonly id: number = 0;

  private resourceDataMap = new Map<string, ResourceDataDef>();
  private contextManager: NewebContextManager;
  private logger: Logger;

  constructor(
    id: number,
    contextManager: NewebContextManager
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.logger = contextManager.getLogger(this);
  }

  addResource(resource: ResourceDataDef) {
    const name = this.contextManager.nameFromNamespace(resource.name, resource.namespace, "resource");
    if (!name) {
      this.logger.warn("name of resource is missing", resource);
      return;
    }
    this.resourceDataMap.set(name, resource);
  }

}
