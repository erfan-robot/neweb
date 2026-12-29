import type { NewebContextManager, NewebObject, Logger, NewebOptions, NewebSceneDef } from "../index.ts";
import { NewebConfig } from "../index.ts";

export class NewebConfigFactory implements NewebObject {
  public static objectName: string = "NewebConfigFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebConfigFactory.objectName;
  }
  
  public readonly options: NewebOptions | undefined;
  public readonly logger: Logger;
  public readonly id: number = 0;

  private config: NewebConfig | undefined;

  private readonly contextManager: NewebContextManager;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    options: NewebOptions | undefined
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.logger = contextManager.getLogger(this);
    this.options = options;
    this.config = new NewebConfig(
      this.contextManager.createId(this),
      this.contextManager,
      this.options,
    );
  }

  public build(): NewebConfig {
    return this.config;
  }

  public setMainScene(scene: NewebSceneDef) {
    this.config.mainScene = scene;
  }

}
