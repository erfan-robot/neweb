import type { NewebContextManager, Logger, NewebObject, NewebToolFactory, NewebComponentConnection, LibraryApi, NewebLibraryFactory } from "../index.ts";


export class LibraryLoader implements NewebObject {
  public static objectName: string = "LibraryLoader";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return LibraryLoader.objectName;
  }

  public toolFactory: NewebToolFactory | undefined;
  public readonly id: number = 0;

  private libraryApiMap = new Map<string, LibraryApi>();
  private logger: Logger;
  private contextManager: NewebContextManager;
  private libraryFactory: NewebLibraryFactory;
  private componentConnections: Set<NewebComponentConnection> = new Set();

  constructor(
    id: number,
    contextManager: NewebContextManager,
    libraryFactory: NewebLibraryFactory
  ) {
    this.id = id;
    this.logger = contextManager.getLogger(this);
    this.contextManager = contextManager;
    this.libraryFactory = libraryFactory;
  }

  loadLibraryFromComponentApi(componentConnection: NewebComponentConnection): void {
    if (this.componentConnections.has(componentConnection)) return;
    const librarys = componentConnection.componentApi?.libraries;
    if (!librarys) return;
    this.componentConnections.add(componentConnection);
    if (librarys && librarys.size > 0) {
      this.libraryFactory.addLibraries(librarys);
    }
  }

  async loadResourceFromUrl(
    url: URL,
  ): Promise<LibraryApi | undefined> {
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
      let libraryApi: LibraryApi | undefined = this.libraryApiMap.get(
        url.href,
      );
      if (!libraryApi) {
        const resourceModule: { default: LibraryApi } = await import(/* @vite-ignore */
          url.href
        );
        libraryApi = resourceModule.default;
        this.libraryApiMap.set(url.href, libraryApi);
        this.libraryFactory.addLibraries(libraryApi.libraries);
      }
      return libraryApi;
    } catch (e) {
      this.logger.warn(
        "error while loading component",
        e,
      );
    }
    return;
  }
}
