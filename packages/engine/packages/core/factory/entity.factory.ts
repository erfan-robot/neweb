import type { NewebContextManager, NewebObject, EntityDef } from "./../index.ts";
import { NewebEntity, NewebEntityDef } from "./../index.ts";

export class NewebEntityFactory implements NewebObject {
  public static objectName: string = "NewebEntityFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebEntityFactory.objectName;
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

  buildFromDef(entityDef: EntityDef): NewebEntity {
    const rEntityDef = new NewebEntityDef(this.contextManager.createId(this), this.contextManager, entityDef);
    const entity = new NewebEntity(this.contextManager.createId(this), rEntityDef);
    return entity;
  }

  build() {
    const entityDef: EntityDef = {
      uid: this.contextManager.createId(this),
    };
    const rEntityDef = new NewebEntityDef(this.contextManager.createId(this), this.contextManager, entityDef);
    const entity = new NewebEntity(this.contextManager.createId(this), rEntityDef);
    return entity;
  }
}
