import type {
  NewebContextManager,
  Observable,
  NewebEntity,
  NewebPath,
  NewebScene,
  NewebEventConnection,
  NewebObject,
  Logger,
  NewebResource,
  SignalType,
  NewebComponentObject,
} from "../index.ts";

export class NewebApp implements NewebObject {
  public static objectName: string = "NewebApp";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebApp.objectName;
  }

  get entites() {
    return this.scene.entities;
  }
  
  get hostUrl() {
    return this.contextManager.hostUrl;
  }
  
  get wsUrl() {
    return this.contextManager.hostWsUrl;
  }

  get mainScene() {
    return this._mainScene;
  }

  set mainScene(scene: NewebScene | undefined) {
    if (!this._mainScene) {
      this._mainScene = scene;
    } else {
      this.logger.warn("Main scene is already set.");
    }
  }

  public readonly scene: NewebScene;
  public readonly entity: NewebEntity;

  public readonly pathMap: Map<string, NewebPath> = new Map();
  public readonly pathUrlMap: Map<string, NewebPath> = new Map();
  public readonly sceneMap: Map<string, NewebScene> = new Map();
  public readonly components: Map<string, NewebComponentObject> = new Map();
  public readonly inputs: Map<string, Observable> = new Map();
  public readonly events: Map<string, Observable> = new Map();
  public readonly signals: Map<string, Observable<SignalType>> = new Map();
  public readonly resources: Map<string, NewebResource> = new Map();
  public readonly connections: Map<string, NewebEventConnection> = new Map();
  public readonly id: number = 0;

  private contextManager: NewebContextManager;
  private logger: Logger;
  private _mainScene: NewebScene | undefined;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    scene: NewebScene,
    entity: NewebEntity
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.scene = scene;
    this.entity = entity;
    this.logger = contextManager.getLogger(this);
  }

  input(name: string) {
    return this.inputs.get(name);
  }

  event(name: string) {
    return this.events.get(name);
  }

  resource(name: string) {
    return this.resources.get(name);
  }
}
