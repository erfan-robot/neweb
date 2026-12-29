import type { NewebContextManager, Logger, NewebObject, ComponentApi, NewebToolFactory } from "./../index.ts";


export class ComponentLoader implements NewebObject {
  public static objectName: string = "ComponentLoader";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return ComponentLoader.objectName;
  }

  public readonly id: number = 0;

  private componentApiMap = new Map<string, ComponentApi>();
  private logger: Logger;
  private contextManager: NewebContextManager;

  constructor(
    id: number,
    contextManager: NewebContextManager,
  ) {
    this.id = id;
    this.logger = contextManager.getLogger(this);
    this.contextManager = contextManager;
  }

  async loadComponentFromUrl(
    url: URL,
  ): Promise<ComponentApi | undefined> {
    try {
      if (this.contextManager.fileExtensions) {
        const changedUrl = this.contextManager.getFileExtension(url.href, this.contextManager.fileExtensions);
        if (changedUrl !== url.href) {
          url = new URL(changedUrl, this.url);
        }
      }
      let componentBuilder: ComponentApi | undefined = this.componentApiMap.get(
        url.href,
      );
      if (!componentBuilder) {
        const componentModule: { default: ComponentApi } = await import(/* @vite-ignore */
          url.href);
        componentBuilder = componentModule.default;
        this.componentApiMap.set(url.href, componentBuilder);
      }
      return componentBuilder;
    } catch (e) {
      this.logger.warn(
        "error while loading component",
        e,
      );
    }
    return;
  }
}
