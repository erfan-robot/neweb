import type {
  Observable,
  NewebComponentObject,
  NewebEntity,
  NewebPath,
  NewebSceneDef,
  NewebObject,
  NewebEventConnection,
  EventConnectionFactory,
  NewebResource,
  SignalType,
} from "./../index.d.ts";

export class NewebScene implements NewebObject {
  public static objectName: string = "NewebScene";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebScene.objectName;
  }

  get entityDefs() {
    return this.sceneDef.entities;
  }

  public path: NewebPath | undefined;
  public loaded: boolean = false;

  public readonly id: number = 0;
  public readonly name: string;
  public readonly components: Map<string, NewebComponentObject> = new Map();
  public readonly entities: Map<number, NewebEntity> = new Map();
  public readonly entityUidMap = new Map<string | number, NewebEntity>();
  public readonly inputs: Map<string, Observable> = new Map();
  public readonly events: Map<string, Observable> = new Map();
  public readonly resources: Map<string, NewebResource> = new Map();
  public readonly signals: Map<string, Observable<SignalType>> = new Map();
  public readonly connections: Map<string, NewebEventConnection> = new Map();
  public readonly sceneDef: NewebSceneDef;
  private eventConnectionFactory: EventConnectionFactory;

  private connectionInitialized: boolean = false;

  constructor(
    id: number,
    sceneDef: NewebSceneDef,
    eventConnectionFactory: EventConnectionFactory
  ) {
    this.id = id;
    this.sceneDef = sceneDef;
    this.name = sceneDef.name;
    this.eventConnectionFactory = eventConnectionFactory;
  }

  eventByAction(action: string) {
    return this.sceneDef.connectionByAction(action);
  }

  input(name: string) {
    return this.inputs.get(name);
  }

  event(name: string) {
    return this.events.get(name);
  }

  initializeConnection() {
    if (this.connectionInitialized) return;
    this.connectionInitialized = true;
    const connections = this.sceneDef.connectionMap;
    if (connections) {
      for (const connection of connections.values()) {
        this.eventConnectionFactory.buildFromScene(this, connection);
      }
    }
    for (const entity of this.entities.values()) {
      if (!entity.entityDef.connectionMap) continue;
      for (const connection of entity.entityDef.connectionMap.values()) {
        this.eventConnectionFactory.buildFromEntity(this, entity, connection);
      }
    }
  }
}
