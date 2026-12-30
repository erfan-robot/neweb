import type {
  ConnectionDef,
  NewebContextManager,
  InputDef,
  Logger,
  PathDef,
  PathTypes,
  NewebObject,
  SceneDef,
  SceneEventDef,
  ResourceDataDefInline,
  ResourceDataLazy,
  ResourceDataSchemaUrl,
  SceneSignalDef,
  NewebPath,
  SceneType,
  SceneConfigParent,
  SceneDefParent,
  SceneDefConnection,
} from "./../index.d.ts";
import { newebPathTypeDetection } from "../index.ts";

export class NewebSceneDef implements NewebObject {
  public static objectName: string = "NewebSceneDef";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebSceneDef.objectName;
  }

  get entities(): SceneDefParent["entities"] {
    return (this.sceneDef as SceneDefParent).entities;
  }

  get base(): SceneDefParent["base"] {
    return (this.sceneDef as SceneDefParent).base;
  }

  public sceneUrl: URL | undefined;
  public path: NewebPath | undefined;

  public sceneDef: SceneDef;
  public name: string;
  public connectionMap: Map<string, ConnectionDef> | undefined;
  public resourceInlineSet: Set<ResourceDataDefInline> | undefined;
  public resourceLazySet: Set<ResourceDataLazy> | undefined;
  public schemas: Set<ResourceDataSchemaUrl> | undefined;
  public inputMap: Map<string, InputDef> | undefined;
  public eventMap: Map<string, SceneEventDef> | undefined;
  public signalMap: Map<string, SceneSignalDef> | undefined;
  public pathMap: Map<string, PathDef> | undefined;
  public pathTypeMap: Map<PathDef["type"], Map<string, PathDef>> | undefined;
  public baseMap: Map<PathTypes, string> | undefined;
  public fileExtensions: SceneConfigParent["fileExtensions"] | undefined;
  public host: NonNullable<SceneConfigParent["clientConfig"]>["host"] | undefined;
  public isHost: SceneConfigParent["isHost"] | undefined;
  public mode: SceneConfigParent["mode"] | undefined;
  public sceneType: SceneType;
  public id: number = 0;

  private logger: Logger;
  private contextManager: NewebContextManager;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    sceneDef: SceneDef,
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.sceneDef = sceneDef;
    this.name = this.contextManager.nameFromNamespace(sceneDef.name, sceneDef.namespace, "scene");
    this.logger = this.contextManager.getLogger(this);
    this.sceneType = sceneDef.type;
    switch(this.sceneType) {
      case "parent":
        this.configureParent(sceneDef as SceneDefParent);
        break;
      case "child":
        this.configureParent(sceneDef as SceneDefParent);
        break;
      case "connections":
        this.configureConnection(sceneDef as SceneDefConnection);
        break;
      default:
        this.logger.warn("unknown scene type", sceneDef);
    }
  }

  connectionByAction(action: string) {
    return this.connectionMap?.get(action);
  }

  inputByName(name: string) {
    return this.inputMap?.get(name);
  }

  pathByName(name: string) {
    return this.pathMap?.get(name);
  }

  eventByName(name: string) {
    return this.eventMap?.get(name);
  }
  
  signalByName(name: string) {
    return this.signalMap?.get(name);
  }

  pathsByType(type: PathTypes) {
    return this.pathTypeMap?.get(type);
  }

  getBase(type: PathTypes) {
    return this.baseMap?.get(type);
  }

  private configureConnection(sceneDef: SceneDefConnection) {
    if (sceneDef.connections) {
      this.connectionMap = new Map<string, ConnectionDef>();
      for (const conn of sceneDef.connections) {
        const name = this.contextManager.nameFromNamespace(conn.name, conn.namespace, "connection");
        this.connectionMap.set(name, conn);
      }
    }
  }

  private configureParent(sceneDef: SceneDefParent) {
    const config = sceneDef.config;
    if (config) {
      if (config.fileExtensions) {
        this.fileExtensions = config.fileExtensions;
      }
      if (config.clientConfig) {
        this.host = config.clientConfig.host;
      }
      if (config.isHost !== undefined) {
        this.isHost = config.isHost;
      }
      this.mode = config.mode;
    }
    if (sceneDef.inputs && sceneDef.inputs.length) {
      this.inputMap = new Map<string, InputDef>();
      for (const input of sceneDef.inputs) {
        const name = this.contextManager.nameFromNamespace(input.name, input.namespace, "input");
        this.inputMap.set(name, input);
      }
    }
    if (sceneDef.events) {
      this.eventMap = new Map<string, SceneEventDef>();
      for (const event of sceneDef.events) {
        const name = this.contextManager.nameFromNamespace(event.name, event.namespace, "event");
        this.eventMap.set(name, event);
      }
    }
    if (sceneDef.signals) {
      this.signalMap = new Map<string, SceneSignalDef>();
      for (const signal of sceneDef.signals) {
        const name = this.contextManager.nameFromNamespace(signal.name, signal.namespace, "signal");
        this.signalMap.set(name, signal);
      }
    }
    if (sceneDef.base) {
      this.baseMap = new Map<PathTypes, string>();
      for (const [type, base] of Object.entries(sceneDef.base)) {
        if (!type || !base) {
          this.logger.warn("name of path is missing", sceneDef);
          continue;
        }
        this.baseMap.set(type as PathTypes, base);
      }
    }
    if (sceneDef.paths) {
      this.pathMap = new Map<string, PathDef>();
      this.pathTypeMap = new Map<PathDef["type"], Map<string, PathDef>>();
      for (const path of sceneDef.paths) {
        let name = path.name;
        if (!name) {
          this.logger.warn("name of path is missing", sceneDef);
          continue;
        }
        if (path.namespace) {
          name = this.contextManager.nameFromNamespace(path.name, path.namespace, "path");
        }
        const pathType = path.type ?? newebPathTypeDetection(path.href);
        let pathTypeMap = this.pathTypeMap.get(pathType);
        if (!pathTypeMap) {
          pathTypeMap = new Map();
          this.pathTypeMap.set(pathType, pathTypeMap);
        }
        pathTypeMap.set(name, path);
        this.pathMap.set(name, path);
      }
    }
    if (sceneDef.resources && sceneDef.resources.length) {
      for (const resource of sceneDef.resources) {
        switch (resource.type) {
          case "inline": {
            (this.resourceInlineSet ??= new Set()).add(resource);
            break;
          }
          case "schema": {
            if (!this.schemas) {
              this.schemas = new Set();
            }
            this.schemas.add(resource);
            break;
          }
          case "resourceDefinition": 
          case "resourceData": {
            if (!this.resourceLazySet) {
              this.resourceLazySet = new Set();
            }
            this.resourceLazySet.add(resource);
            break;
          }
          default: {
            this.logger.warn("unknown type of scene resource", resource);
          }
        }
      }
    }
  }
}
