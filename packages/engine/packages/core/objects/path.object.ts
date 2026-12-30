import type {
  NewebContextManager,
  Logger,
  PathDef,
  PathTypes,
  NewebResourceDefFactory,
  SceneLoader,
  NewebObject,
  AssetType,
  ResourceLoader,
  LibraryLoader,
  NewebUiComponentFunction
} from "./../index.d.ts";
import { newebPathTypeDetection } from "./../index.ts";

export class NewebPath implements NewebObject, Omit<PathDef, "type"> {
  public static objectName: string = "NewebPath";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebPath.objectName;
  }

  get loaded() {
    return this._loaded;
  }

  get href() {
    return this.resourceUrl?.href;
  }

  get resourceUrl() {
    return this._url;
  }

  public readonly id: number = 0;
  public readonly _url: URL;
  public readonly name: string;

  public readonly type: PathTypes = "maintained";
  public readonly assetType: AssetType | undefined;
  public readonly assetUrl: string | undefined;
  private _loaded = false;
  private _data: unknown;
  private logger: Logger;
  private contextManager: NewebContextManager;
  private resourceFactory: NewebResourceDefFactory;
  private sceneLoader: SceneLoader;
  private resourceLoader: ResourceLoader;
  private libraryLoader: LibraryLoader;
  private pathDef?: PathDef;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    resourceFactory: NewebResourceDefFactory,
    sceneLoader: SceneLoader,
    resourceLoader: ResourceLoader,
    libraryLoader: LibraryLoader,
    url: URL,
    name: string,
    pathDef?: PathDef,
    explicitType?: PathTypes
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.resourceFactory = resourceFactory;
    this.sceneLoader = sceneLoader;
    this.resourceLoader = resourceLoader;
    this.libraryLoader = libraryLoader;
    this._url = url;
    this.name = name;
    this.pathDef = pathDef;
    this.type = explicitType ?? newebPathTypeDetection(url.href);
    if (this.type === "maintained" && pathDef && pathDef.asset) {
      this.type = "asset"
      this.assetType = pathDef.asset.type;
      this.assetUrl = pathDef.asset.url;
    }
    if (pathDef && pathDef.type && this.type === "module") {
      switch (pathDef.type) {
        case "component":
          this.type = "component";
          break;
        case "resourceDefinition":
          this.type = "resourceDefinition";
          break;
      }
    }
    this.logger = contextManager.getLogger(this);
  }

  async load<T>(): Promise<T | undefined> {
    if (this._loaded) return this._data as T;
    if (!this.resourceUrl) {
      this.logger.warn("tyring to load empty path");
      return;
    }
    switch (this.type) {
      case "scene": {
        return (await this.loadScene()) as T;
      }
      case "resourceData": {
        return (await this.loadResource()) as T;
      }
      case "library": {
        return (await this.loadLibrary()) as T;
      }
      case "uiComponent": {
        return (await this.loadUiComponent()) as T;
      }
      case "resourceDefinition": {
        return (await this.resourceDefinitionLoader()) as T;
      }
      case "module": {
        return (await this.moduleLoader()) as T;
      }
    }
  }

  private async moduleLoader() {
    try {
      this._data = await import(/* @vite-ignore */ this._url.href);
      this._loaded = true;
      return this._data;
    } catch (e) {
      this.logger.warn("loading module failed", this.name, e);
    }
  }

  private async loadUiComponent() {
    try {
      this._data = await import(/* @vite-ignore */ this._url.href);
      const uiComponent = (this._data as { default: NewebUiComponentFunction }).default;
      // this.contextManager.componentFactory.registerUiComponent(this.name, uiComponent, this.pathDef?.namespace);
      this._loaded = true;
      return this._data;
    } catch (e) {
      this.logger.warn("loading uiComponent failed", this.name, e);
    }
  }
  private async loadLibrary() {
    try {
      const api = await this.libraryLoader.loadResourceFromUrl(this._url);
      if (api) {
        this._data = api;
        this._loaded = true;
      }
      return this._data;
    } catch (e) {
      this.logger.warn("loading library failed", this.name, e);
    }
  }

  private async resourceDefinitionLoader() {
    try {
      this._data = await this.resourceLoader.loadResourceFromUrl(this._url);
      this._loaded = true;
      return this._data;
    } catch (e) {
      this.logger.warn("loading resourceDefinition failed", this.name, e);
    }
  }

  async loadResource() {
    if (this._loaded) return this._data;
    if (!this.resourceUrl) {
      this.logger.warn("trying to load empty path");
      return;
    }
    try {
      const response = await fetch(this.href);
      if (!response.ok) {
        this.logger.warn("loading resource failed", response);
        return response;
      }
      this._data = await response.json();
      this._loaded = true;
      return this._data;
    } catch (e) {
      this.logger.warn("loading resource failed", e);
    }
  }

  private async loadScene() {
    try {
      this._data = await this.sceneLoader.loadSceneFromUrl(this._url);
      this._loaded = true;
      return this._data;
    } catch (e) {
      this.logger.warn("loading Scene module failed", e);
    }
  }
}
