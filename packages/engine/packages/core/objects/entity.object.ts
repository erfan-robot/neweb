import type {
  Observable,
  NewebComponentObject,
  NewebComponentDef,
  NewebEntityDef,
  NewebEventConnection,
  NewebObject,
  NewebResource,
  SignalType,
} from "./../index.d.ts";

export class NewebEntity implements NewebObject {
  public static objectName: string = "NewebEntity";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebEntity.objectName;
  }

  public parent: NewebEntity | undefined;

  public readonly componentDefs: Map<string, NewebComponentDef> = new Map();
  public readonly components: Map<string, NewebComponentObject> = new Map();
  public readonly componentGroups: Set<string> = new Set();
  public readonly connections: Map<string, NewebEventConnection> = new Map();
  public readonly inputs: Map<string, Observable> = new Map();
  public readonly events: Map<string, Observable> = new Map();
  public readonly resources: Map<string, NewebResource> = new Map();
  public readonly signals: Map<string, Observable<SignalType>> = new Map();

  public readonly entityDef: NewebEntityDef;
  public readonly id: number = 0;


  constructor(
    id: number,
    entityDef: NewebEntityDef,
  ) {
    this.id = id;
    this.entityDef = entityDef;
  }

  input(name: string) {
    return this.inputs.get(name);
  }

  event(name: string) {
    return this.events.get(name);
  }
}
