import type {
  NewebContextManager,
  EntityDef,
  ResourceDataDefInline,
  Logger,
  NewebObject,
  EntityConnectionDef,
  EntitySignalDef,
  EntityEventDef,
  EntityInputDef,
  ResourceDataLazy,
  ResourceDataPathType,
  NewebComponentDef
} from "./../index.d.ts";

export class NewebEntityDef implements NewebObject {
  public static objectName: string = "NewebEntityDef";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebEntityDef.objectName;
  }

  public readonly componentDefs: Map<string, NewebComponentDef> = new Map<string, NewebComponentDef>();
  public readonly inputMap: Map<string, EntityInputDef> | undefined;
  public readonly eventMap: Map<string, EntityEventDef> | undefined;
  public readonly signalMap: Map<string, EntitySignalDef> | undefined;
  public readonly resourceInlineMap: Map<string, ResourceDataDefInline> | undefined;
  public readonly resourceLazyMap: Map<ResourceDataPathType, ResourceDataLazy> | undefined;
  public readonly connectionMap: Map<string, EntityConnectionDef> | undefined;
  public readonly id: number = 0;

  private logger: Logger;
  private contextManager: NewebContextManager;
  private entityDef: EntityDef;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    entityDef: EntityDef,
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.entityDef = entityDef;
    this.logger = this.contextManager.getLogger(this);
    if (entityDef.connections) {
      this.connectionMap = new Map<string, EntityConnectionDef>();
      for (const conn of entityDef.connections) {
        const name = contextManager.nameFromNamespace(conn.name, conn.namespace, "connection");
        this.connectionMap.set(name, conn);
      }
    }
    if (entityDef.inputs && entityDef.inputs.length) {
      this.inputMap = new Map<string, EntityInputDef>();
      for (const input of entityDef.inputs) {
        const name = contextManager.nameFromNamespace(input.name, input.namespace, "input");
        this.inputMap.set(name, input);
      }
    }
    if (entityDef.signals && entityDef.signals.length) {
      this.signalMap = new Map<string, EntitySignalDef>();
      for (const signal of entityDef.signals) {
        const name = contextManager.nameFromNamespace(signal.name, signal.namespace, "signal");
        this.signalMap.set(name, signal);
      }
    }
    if (entityDef.events && entityDef.events.length) {
      this.eventMap = new Map<string, EntityEventDef>();
      for (const event of entityDef.events) {
        const name = contextManager.nameFromNamespace(event.name, event.namespace, "event");
        this.eventMap.set(name, event);
      }
    }
    if (entityDef.connections) {
      this.connectionMap = new Map<string, EntityConnectionDef>(
        Object.entries(entityDef.connections),
      );
    }
  }

  inputByName(name: string) {
    return this.inputMap?.get(name);
  }

  eventByName(name: string) {
    return this.eventMap?.get(name);
  }

  signalByName(name: string) {
    return this.signalMap?.get(name);
  }

  resourceByName(name: string) {
    return this.resourceInlineMap?.get(name);
  }
}
