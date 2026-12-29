import type {
  NewebContextManager,
  NewebObject,
  NewebLibrary,
  NewebLibraryResult,
  LibraryName,
  LibraryMapType,
  Logger,
  CreateLibraryParams,
} from "./../index.ts";
import { NewebLibraryObject } from "./../index.ts";

export class NewebLibraryFactory implements NewebObject {
  public static objectName: string = "NewebLibraryFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebLibraryFactory.objectName;
  }

  public readonly createLibraryName = (library: NewebLibrary): LibraryName => {
    const namespace = library.namespace;
    let name = `${namespace.name}.${library.name}`;
    if (namespace.package) {
      name = `${namespace.name}.${namespace.package}.${library.name}`;
    }
    if (namespace.version) {
      name = `${name}@${namespace.version}`;
    }
    return name as LibraryName;
  }

  public readonly getLibraryName = (library: CreateLibraryParams): LibraryName => {
    if (typeof library === "string") {
      return library as LibraryName;
    }
    const namespace = library.namespace;
    let name = `${namespace.name}.${library.name}`;
    if (namespace.package) {
      name = `${namespace.name}.${namespace.package}.${library.name}`;
    }
    if (namespace.version) {
      name = `${name}@${namespace.version}`;
    }
    return name as LibraryName;
  }

  public readonly libraries: Map<LibraryName, NewebLibraryResult> = new Map();
  public readonly id: number = 0;

  private readonly contextManager: NewebContextManager;
  private readonly libraryObject: NewebLibraryObject;
  private readonly logger: Logger;

  constructor(
    id: number,
    contextManager: NewebContextManager
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.logger = contextManager.getLogger(this);
    this.libraryObject = new NewebLibraryObject(contextManager.createId(this), this);
  }

  addLibraries(libraryMap: LibraryMapType): void {
    for (const [config, library] of libraryMap) {
      const name = this.createLibraryName(config);
      if (this.libraries.has(name)) {
        this.logger.warn(`Library ${name} is already registered.`);
        continue;
      }
      this.libraries.set(name, library);
      let subname = this.getLibraryName({
        name: config.name,
        namespace: {
          name: config.namespace.name
        }
      });
      this.libraries.set(subname, library);
      subname = this.getLibraryName({
        name: config.name,
        namespace: {
          name: config.namespace.name,
          version: config.namespace.version
        }
      });
      this.libraries.set(subname, library);
      subname = this.getLibraryName({
        name: config.name,
        namespace: {
          name: config.namespace.name,
          package: config.namespace.package
        }
      });
      this.libraries.set(subname, library);
      subname = this.getLibraryName({
        name: config.name,
        namespace: {
          name: config.namespace.name,
          version: config.namespace.version
        }
      });
      this.libraries.set(subname, library);
    }
  }

  getLibrary(): NewebLibraryObject {
    return this.libraryObject;
  }
}
