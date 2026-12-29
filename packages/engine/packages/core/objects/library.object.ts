import type {
  CreateLibraryParams,
  NewebLibraryFactory,
  NewebObject
} from "./../index.d.ts";

export class NewebLibraryObject implements NewebObject {
  public static objectName: string = "NewebLibraryObject";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebLibraryObject.objectName;
  }

  public readonly id: number = 0;
  private readonly libraryFactory: NewebLibraryFactory;

  constructor(id: number, libraryFactory: NewebLibraryFactory) {
    this.id = id;
    this.libraryFactory = libraryFactory;
  }

  get<T>(name: CreateLibraryParams) {
    const libraryName = this.libraryFactory.getLibraryName(name);
    return this.libraryFactory.libraries.get(libraryName)?.library as T;
  }

}