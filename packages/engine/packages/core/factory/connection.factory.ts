import type {
  ComponentLoader,
  NewebContextManager,
  Logger,
  NewebPath,
  NewebObject,
  NewebResourceFactory,
  ResourceDataPathType
} from "./../index.ts";
import { NewebComponentConnection } from "./../index.ts";

export type ConnectionType = "scene" | "component" | ResourceDataPathType;

export class NewebConnectionFactory implements NewebObject {
  public static objectName: string = "NewebConnectionFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebConnectionFactory.objectName;
  }

  public readonly componentConnectionMap = new Map<string, NewebComponentConnection>();
  public readonly connectionTypeMap = new Map<ConnectionType, Set<string>>();
  public readonly id: number = 0;

  private logger: Logger;
  private contextManager: NewebContextManager;
  private componentLoader: ComponentLoader;
  private resourceFactory: NewebResourceFactory;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    componentLoader: ComponentLoader,
    resourceFactory: NewebResourceFactory
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.componentLoader = componentLoader;
    this.resourceFactory = resourceFactory;
    this.logger = contextManager.getLogger(this);
  }

  buildComponentConnection(path: NewebPath) {
    if (!path || !path.href) {
      this.logger.warn("path is missing");
      throw new Error("[ConnectionFactory] warning path is missing");
    }
    if (path.type !== "component") {
      this.logger.warn("path is not a component path");
      throw new Error("[ConnectionFactory] warning path is not a component path");
    }
    const href = path.href;
    let connection = this.componentConnectionMap.get(href);
    if (!connection) {
      connection = new NewebComponentConnection(
        this.contextManager.createId(this),
        this.contextManager,
        this.componentLoader,
        this.resourceFactory,
        path
      );
      connection.load();
      this.componentConnectionMap.set(href, connection);
      let connectionTypeSet = this.connectionTypeMap.get("component");
      if (!connectionTypeSet) {
        connectionTypeSet = new Set();
        this.connectionTypeMap.set("component", connectionTypeSet);
      }
      connectionTypeSet.add(href);
    }
    return connection;
  }
}
