import type {
  NewebContextManager,
  Logger,
  NewebResourceDefFactory,
  SceneLoader,
  NewebObject,
  NewebSceneDef,
  PathParams,
  ResourceLoader,
  LibraryLoader
} from "./../index.ts";
import { NewebPath } from "./../index.ts";

export class NewebPathFactory implements NewebObject {
  public static objectName: string = "NewebPathFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebPathFactory.objectName;
  }

  public readonly id: number = 0;

  private logger: Logger;
  private contextManager: NewebContextManager;
  private resourceFactory: NewebResourceDefFactory;
  private sceneLoader: SceneLoader;
  private resourceLoader: ResourceLoader;
  private libraryLoader: LibraryLoader;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    resourceFactory: NewebResourceDefFactory,
    sceneLoader: SceneLoader,
    resourceLoader: ResourceLoader,
    libraryLoader: LibraryLoader
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.resourceFactory = resourceFactory;
    this.sceneLoader = sceneLoader;
    this.resourceLoader = resourceLoader;
    this.libraryLoader = libraryLoader;
    this.logger = contextManager.getLogger(this);
  }

  buildRoot(url: URL): NewebPath {
    if (this.contextManager.root) {
      this.logger.debug("root path is already created", url.href);
      return this.contextManager.root;
    }
    const app = this.contextManager.app;
    if (app.pathUrlMap.has(url.href)) {
      this.logger.debug("scene is already loaded", url.href);
      return app.pathUrlMap.get(url.href)!;
    }

    const root: NewebPath = new NewebPath(
      this.contextManager.createId(this),
      this.contextManager,
      this.resourceFactory,
      this.sceneLoader,
      this.resourceLoader,
      this.libraryLoader,
      url,
      "root"
    );
    this.contextManager.root = root;
    return root;
  }

  buildDynamic(params: PathParams): NewebPath {
    const app = this.contextManager.app;
    const name = this.contextManager.nameFromNamespace(params.name, params.namespace, "path");
    const url = new URL(params.url.href);
    const existing = app.pathMap.get(name);
    if (existing) {
      if (existing.href !== url.href || (params.type !== undefined && existing.type !== params.type)) throw new Error(`Conflicting dynamic path: ${name}`);
      return existing;
    }
    const byUrl = app.pathUrlMap.get(url.href);
    if (byUrl) {
      if (byUrl.name !== name || (params.type !== undefined && byUrl.type !== params.type)) throw new Error(`Conflicting dynamic path URL: ${url.href}`);
      app.pathMap.set(name, byUrl);
      return byUrl;
    }
    const path = new NewebPath(this.contextManager.createId(this), this.contextManager, this.resourceFactory,
      this.sceneLoader, this.resourceLoader, this.libraryLoader, url, name, undefined, params.type);
    app.pathMap.set(name, path);
    app.pathUrlMap.set(url.href, path);
    return path;
  }

  buildFromUrl(url: URL, name: string, sceneDef: NewebSceneDef): NewebPath {
    const app = this.contextManager.app;
    const pathWithSameHref = app.pathUrlMap.get(url.href);
    if (pathWithSameHref) {
      if (pathWithSameHref.name !== name) {
        this.logger.warn(
          "try to load same url with different names",
          name,
          url
        );
      }
      return pathWithSameHref;
    }

    const pathDef = sceneDef.pathByName(name);

    const pathResource: NewebPath = new NewebPath(
      this.contextManager.createId(this),
      this.contextManager,
      this.resourceFactory,
      this.sceneLoader,
      this.resourceLoader,
      this.libraryLoader,
      url,
      name,
      pathDef
    );
    return pathResource;
  }
}
