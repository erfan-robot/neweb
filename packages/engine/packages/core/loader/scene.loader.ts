import type { NewebContextManager, Logger, Runtime, SceneDef, NewebObject } from "./../index.ts";

export class SceneLoader implements NewebObject {
  public static objectName: string = "SceneLoader";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return SceneLoader.objectName;
  }

  public readonly id: number = 0;

  private logger: Logger;
  private contextManager: NewebContextManager;
  private runtime: Runtime;
  constructor(
    id: number,
    contextManager: NewebContextManager,
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.runtime = contextManager.runtime;
    this.logger = this.contextManager.getLogger(this);
  }

  async loadSceneFromUrl(
    url: URL,
  ): Promise<SceneDef | undefined> {
    try {
      if (!url || !url.href.endsWith(".json")) {
        this.logger.warn("only Scene loading as json");
        return;
      }
      let sceneDef: SceneDef | undefined;
      switch (this.runtime) {
        case "node": {
          sceneDef = await import(/* @vite-ignore */url.href, { with: { type: "json" } })
          break;
        }
        default: {
          const response = await fetch(url.href);
          if (!response.ok) {
            this.logger.warn("Failed to fetch scene", response);
            return;
          }
          sceneDef = await response.json();
        }
      }
      return sceneDef;
    } catch (e) {
      this.logger.error("fetching SceneDef failed", e);
    }
    return;
  }
}
