import type { SceneDef, NewebContextManager, NewebObject, NewebPath } from "./../index.ts";
import { NewebSceneDef } from "./../index.ts";

export class NewebSceneDefFactory implements NewebObject {
  public static objectName: string = "NewebSceneDefFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebSceneDefFactory.objectName;
  }

  public readonly id: number = 0;

  private contextManager: NewebContextManager;

  constructor(
    id: number,
    contextManager: NewebContextManager,
  ) {
    this.id = id;
    this.contextManager = contextManager;
  }

  buildFromSceneDef(sceneDef: SceneDef, path?: NewebPath): NewebSceneDef {
    const newebSceneDef = new NewebSceneDef(
      this.contextManager.createId(this),
      this.contextManager,
      sceneDef,
    );
    newebSceneDef.sceneUrl = path?.resourceUrl;
    newebSceneDef.path = path;
    return newebSceneDef;
  }
}
