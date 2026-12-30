import type { NewebContextManager, Logger, NewebObject, NewebToolFactory, ResourceApi, NewebResourceFactory, NewebComponentConnection, NewebResource } from "./../index.ts";


export class ResourceLoader implements NewebObject {
  public static objectName: string = "ResourceLoader";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return ResourceLoader.objectName;
  }

  public toolFactory: NewebToolFactory | undefined;
  public readonly id: number = 0;

  private resourceApiMap = new Map<string, ResourceApi>();
  private logger: Logger;
  private contextManager: NewebContextManager;
  private resourceFactory: NewebResourceFactory;
  private componentConnections: Set<NewebComponentConnection> = new Set();

  constructor(
    id: number,
    contextManager: NewebContextManager,
    resourceFactory: NewebResourceFactory
  ) {
    this.id = id;
    this.logger = contextManager.getLogger(this);
    this.contextManager = contextManager;
    this.resourceFactory = resourceFactory;
  }

  loadResourceFromComponentApi(componentConnection: NewebComponentConnection): void {
    if (this.componentConnections.has(componentConnection)) return;
    const resources = componentConnection.resources;
    if (!resources) return;
    this.componentConnections.add(componentConnection);
    this.resourceFactory.registerResource(resources);
  }

  async loadResourceFromUrl(
    url: URL,
  ): Promise<ResourceApi | undefined> {
    try {
      if (this.contextManager.fileExtensions) {
        const changedUrl = this.contextManager.getFileExtension(url.href, this.contextManager.fileExtensions);
        if (changedUrl.endsWith("x")) {
          this.logger.warn("resource of type jsx or tsx not allowed", url);
          return;
        }
        if (changedUrl !== url.href) {
          url = new URL(changedUrl, url);
        }
      }
      let resourceApi: ResourceApi | undefined = this.resourceApiMap.get(
        url.href,
      );
      if (!resourceApi) {
        const resourceModule: { default: ResourceApi } = await import(/* @vite-ignore */
          url.href
        );
        resourceApi = resourceModule.default;
        this.resourceApiMap.set(url.href, resourceApi);
        this.resourceFactory.registerResource(resourceApi.resources);
      }
      return resourceApi;
    } catch (e) {
      this.logger.warn(
        "error while loading component",
        e,
      );
    }
    return;
  }
}
