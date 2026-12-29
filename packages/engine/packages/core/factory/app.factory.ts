import type {
  NewebContextManager,
  NewebEntityFactory,
  NewebSceneFactory,
  NewebObject,
} from "./../index.ts";
import { NewebApp } from "./../index.ts";

export class NewebAppFactory implements NewebObject {
  public static objectName: string = "NewebAppFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebAppFactory.objectName;
  }

  public readonly id: number = 0;

  private contextManager: NewebContextManager;
  private sceneFactory: NewebSceneFactory;
  private entityFactory: NewebEntityFactory;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    sceneFactory: NewebSceneFactory,
    entityFactory: NewebEntityFactory
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.sceneFactory = sceneFactory;
    this.entityFactory = entityFactory;
  }

  build() {
    const scene = this.sceneFactory.build("app-thread");
    const appThreadEntity = this.entityFactory.build();
    scene.entityUidMap.set("thread", appThreadEntity);
    const entity = this.entityFactory.build();
    const rApp = new NewebApp(this.contextManager.createId(this), this.contextManager, scene, entity);
    return rApp;
  }
}
