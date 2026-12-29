import type {
  NewebContextManager,
  EntityDef,
  NewebEntityFactory,
  Logger,
  NewebPathFactory,
  NewebApp,
  NewebPath,
  NewebSceneDef,
  Runtime,
  SceneDef,
  NewebSceneDefFactory,
  NewebObject,
  NewebObservableFactory,
  NewebRpcFactory,
  EventConnectionFactory,
  NewebEntity,
  NewebConfigFactory,
  NewebResourceFactory,
  SignalType,
  NewebComponentFactory,
  ComponentDef,
  Observable,
  NewebConnectionFactory,
  NewebComponentObject,
  ResourceLoader,
  LibraryLoader,
  PathTypes,
  SceneDefParent,
} from "./../index.ts";
import { NewebComponentDef, NewebScene, getFilenameFromUrl } from "./../index.ts";

export class BuildScope {
  public scene: NewebScene;
  public entityMap = new Map<number, NewebEntity>();
  public componentDefsApp = new Set<NewebComponentDef>();
  public componentDefsScene = new Map<NewebEntity, NewebComponentDef>();
  public componentDefsEntity = new Map<NewebComponentDef, NewebEntity>();
  public componentDefsThread = new Set<NewebComponentDef>();
}

export class NewebSceneFactory implements NewebObject {
  public static objectName: string = "NewebSceneFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebSceneFactory.objectName;
  }

  public readonly id: number = 0;

  public app: NewebApp = undefined as unknown as NewebApp;

  public componentDefFactory = (def: ComponentDef, path: NewebPath) => {
    return new NewebComponentDef(this.contextManager.createId(this), this.contextManager, def, path);
  };

  private threadName: string;
  private logger: Logger;
  private contextManager: NewebContextManager;
  private runtime: Runtime;
  private componentFactory: NewebComponentFactory;
  private connectionFactory: NewebConnectionFactory;
  private pathFactory: NewebPathFactory;
  private sceneDefFactory: NewebSceneDefFactory;
  private entityFactory: NewebEntityFactory;
  private rpcFactory: NewebRpcFactory;
  private observableFactory: NewebObservableFactory;
  private eventConnectionFactory: EventConnectionFactory;
  private configFactory: NewebConfigFactory;

  private resourceFactory: NewebResourceFactory;
  private resourceLoader: ResourceLoader;
  private libraryLoader: LibraryLoader;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    runtime: Runtime,
    componentFactory: NewebComponentFactory,
    connectionFactory: NewebConnectionFactory,
    pathFactory: NewebPathFactory,
    sceneDefFactory: NewebSceneDefFactory,
    entityFactory: NewebEntityFactory,
    rpcFactory: NewebRpcFactory,
    observableFactory: NewebObservableFactory,
    eventConnectionFactory: EventConnectionFactory,
    libraryLoader: LibraryLoader,
    resourceLoader: ResourceLoader,
    resourceFactory: NewebResourceFactory,
    hostFactory: NewebConfigFactory
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.runtime = runtime;
    this.connectionFactory = connectionFactory;
    this.componentFactory = componentFactory;
    this.pathFactory = pathFactory;
    this.sceneDefFactory = sceneDefFactory;
    this.entityFactory = entityFactory;
    this.rpcFactory = rpcFactory;
    this.observableFactory = observableFactory;
    this.eventConnectionFactory = eventConnectionFactory;
    this.libraryLoader = libraryLoader;
    this.resourceFactory = resourceFactory;
    this.resourceLoader = resourceLoader;
    this.configFactory = hostFactory;
    this.threadName = this.contextManager.threadName;
    this.logger = this.contextManager.getLogger(this);
  }

  buildFromDef(sceneDef: NewebSceneDef): NewebScene {
    const scene = new NewebScene(
      this.contextManager.createId(this),
      sceneDef,
      this.eventConnectionFactory
    );
    const sceneEvents = sceneDef.eventMap;
    if (!sceneEvents) {
      return scene;
    }
    for (const [name, event] of sceneEvents) {
      const isSignal = typeof event.data === "undefined" || event.data === null;
      if (!isSignal) {
        const eventObservable = this.observableFactory.build(name, event.data, "event");
        scene.events.set(name, eventObservable);
      } else {
        const eventObservable = this.observableFactory.build<SignalType>(name, event.data === null ? null : undefined, "signal");
        scene.signals.set(name, eventObservable);
      }
    }
    return scene;
  }

  build(name: string): NewebScene {
    const sceneDef: SceneDef = {
      version: "1.0.0",
      type: "root",
      name,
      namespace: {
        name: "neweb",
        version: "1.0.0"
      },
      commands: {
        engine: ["started Time", Date.now()]
      }
    };
    const rSceneDef = this.sceneDefFactory.buildFromSceneDef(sceneDef);
    const scene = new NewebScene(
      this.contextManager.createId(this),
      rSceneDef,
      this.eventConnectionFactory
    );
    return scene;
  }

  async buildRoot(url: URL): Promise<boolean> {
    const scenePath = this.pathFactory.buildRoot(url);
    const sceneDef = await scenePath.load<SceneDef>();
    if (!sceneDef) {
      this.logger.warn("failed to load scene definition", url);
      return false;
    }
    return this.buildSceneDef(scenePath, sceneDef);
  }

  async buildSceneDef(path: NewebPath, sceneDef: SceneDef, forceLoad?: boolean): Promise<boolean> {
    let sceneName = sceneDef?.name;
    if (!sceneDef || !sceneName) {
      this.logger.warn("invalid scene definition, name is missing", sceneDef);
      return false;
    }
    sceneName = this.contextManager.nameFromNamespace(sceneName, sceneDef.namespace, "scene");
    const app = this.app;
    if (app.sceneMap.has(sceneName)) return true;
    const sceneRuntime = (sceneDef as SceneDefParent).config?.runtime;
    if (sceneRuntime && this.runtime !== sceneRuntime) {
      return true;
    }
    try {
      const rSceneDef = this.sceneDefFactory.buildFromSceneDef(sceneDef, path);
      
      if (!app.mainScene) {
        this.configureFromSceneDef(rSceneDef);
      }

      const communication = this.contextManager.communication;
      const thread = (sceneDef as SceneDefParent).config?.thread;
      if (thread && !forceLoad) {
        const threadName = thread.name;
        const isNotRightThread = (!threadName && this.threadName !== "main") ||
          (threadName && this.threadName !== threadName);
        if (isNotRightThread) {
          await communication.loadSceneInThread(path, sceneDef);
          return true;
        }
      }

      const scene = new NewebScene(
        this.contextManager.createId(this),
        rSceneDef,
        this.eventConnectionFactory
      );

      /* if (rSceneDef.resourceLazySet) {
        try {
          for (const resource of rSceneDef.resourceLazySet) {
            const name = this.contextManager.nameFromNamespace("resource", resource.name, resource.namespace);
            const resourceUrl = new URL(resource.url);
            const path = this.pathFactory.buildFromUrl(resourceUrl, name, rSceneDef);
            const data = await path.loadResource();
            const resourceDataDef: ResourceDataDefInline = {
              type: "inline",
              name,
              scope: "scene",
              data: data as ResourceDataDefInline["data"]
            }
            if (resource.namespace) {
              resourceDataDef.namespace = resource.namespace;
            }
            this.resourceFactory.add(path.resourceUrl.href, scene, resourceDataDef);
            this.logger.log("Loaded resource data", data);
          }
        } catch (error) {
          this.logger.error("Failed to load resource URLs", error);
        }
      } */

      if (!app.mainScene) {
        app.mainScene = scene;
      }
      app.sceneMap.set(scene.name, scene);


      scene.path = path;
      const componentPathMap = this.createPathMap(rSceneDef, "component"); // will remove unworking path

      const buildScope = this.createBuildScope(scene, componentPathMap);
      if (!buildScope) {
        this.logger.warn("something went wrong while parsing the scene", componentPathMap);
        return false;
      }

      if (rSceneDef.inputMap) {
        for (const [name, inputDef] of rSceneDef.inputMap) {
          let input: Observable<unknown>;
          const scope = inputDef.scope ?? "scene";
          const data = inputDef.data;
          switch (scope) {
            case "app": {
              input = app.inputs.get(name);
              if (!input) {
                input = this.observableFactory.build(name, data, "input");
              } else {
                input.emit(data);
              }
              break;
            }
            case "thread": {
              input = app.scene.inputs.get(name);
              if (!input) {
                input = this.observableFactory.build(name, data, "input");
              } else {
                input.emit(data);
              }
              break;
            }
            case "scene": {
              input = scene.inputs.get(name);
              if (!input) {
                input = this.observableFactory.build(name, data, "input");
              } else {
                input.emit(data);
              }
              break;
            }
            default: {
              this.logger.warn(`scope for input not allowed as scene scope: ${scope}`);
            }
          }
        }
      }
      if (rSceneDef.eventMap) {
        for (const [name, eventDef] of rSceneDef.eventMap) {
          let event: Observable<unknown>;
          const scope = eventDef.scope ?? "scene";
          const data = eventDef.data;
          switch (scope) {
            case "app": {
              event = app.events.get(name);
              if (!event) {
                event = this.observableFactory.build(name, data, "event");
              } else {
                event.emit(data);
              }
              break;
            }
            case "thread": {
              event = app.scene.events.get(name);
              if (!event) {
                event = this.observableFactory.build(name, data, "event");
              } else {
                event.emit(data);
              }
              break;
            }
            case "scene": {
              event = scene.events.get(name);
              if (!event) {
                event = this.observableFactory.build(name, data, "event");
              } else {
                event.emit(data);
              }
              break;
            }
            default: {
              this.logger.warn(`scope for input not allowed as scene scope: ${scope}`);
            }
          }
        }
      }
      if (rSceneDef.signalMap) {
        for (const [name, signalDef] of rSceneDef.signalMap) {
          let signal: Observable<unknown>;
          const scope = signalDef.scope ?? "scene";
          const data = signalDef.data;
          switch (scope) {
            case "app": {
              signal = app.signals.get(name);
              if (!signal) {
                signal = this.observableFactory.build(name, data, "signal");
              }
              break;
            }
            case "thread": {
              signal = app.scene.signals.get(name);
              if (!signal) {
                signal = this.observableFactory.build(name, data, "signal");
              }
              break;
            }
            case "scene": {
              signal = scene.signals.get(name);
              if (!signal) {
                signal = this.observableFactory.build(name, data, "signal");
              }
              break;
            }
            default: {
              this.logger.warn(`scope for input not allowed as scene scope: ${scope}`);
            }
          }
        }
      }

      const libraries = this.createPathMap(rSceneDef, "library");
      for (const libraryPath of libraries.values()) {
        libraryPath.load();
      }
      const uiComponents = this.createPathMap(rSceneDef, "uiComponent");
      for (const UiComponentPath of uiComponents.values()) {
        UiComponentPath.load();
      }

      for (const path of componentPathMap.values()) {
        switch (path.type) {
          case "component":
            const connection = this.connectionFactory.buildComponentConnection(path);
            await this.componentFactory.registerConnection(connection);
            this.resourceLoader.loadResourceFromComponentApi(connection);
            this.libraryLoader.loadLibraryFromComponentApi(connection);
            break;
        }
      }

      const createdComponents = new Set<NewebComponentObject>();

      for (const cdef of buildScope.componentDefsApp) {
        if (app.components.has(cdef.selector)) continue;
        const metaComponent = this.componentFactory.createMeta(cdef.componentDef.component);
        const component = await this.componentFactory.createComponent(scene, app.entity, cdef, metaComponent);
        app.components.set(cdef.selector, component);
        if (component.onInit) {
          if (component.lazy.onInit) {
            await component.onInit();
          } else {
            component.onInit();
          }
        }
        createdComponents.add(component);
      }

      for (const cdef of buildScope.componentDefsThread) {
        if (app.scene.components.has(cdef.selector)) continue;
        const metaComponent = this.componentFactory.createMeta(cdef.componentDef.component);
        const component = await this.componentFactory.createComponent(scene, app.entity, cdef, metaComponent);
        app.scene.components.set(cdef.selector, component);
        if (component.onInit) {
          if (component.lazy.onInit) {
            await component.onInit();
          } else {
            component.onInit();
          }
        }
        createdComponents.add(component);
      }

      for (const [entity, cdef] of buildScope.componentDefsScene) {
        if (scene.components.has(cdef.selector)) continue;
        const metaComponent = this.componentFactory.createMeta(cdef.componentDef.component);
        const component = await this.componentFactory.createComponent(scene, entity, cdef, metaComponent);
        scene.components.set(cdef.selector, component);
        entity.components.set(cdef.selector, component);
        if (component.onInit) {
          if (component.lazy.onInit) {
            await component.onInit();
          } else {
            component.onInit();
          }
        }
        createdComponents.add(component);
      }

      for (const [cdef, entity] of buildScope.componentDefsEntity) {
        const metaComponent = this.componentFactory.createMeta(cdef.componentDef.component);
        const component = await this.componentFactory.createComponent(scene, entity, cdef, metaComponent);
        scene.components.set(cdef.selector, component);
        entity.components.set(cdef.selector, component);
        if (component.onInit) {
          if (component.lazy.onInit) {
            await component.onInit();
          } else {
            component.onInit();
          }
        }
        createdComponents.add(component);
      }

      for (const component of createdComponents) {
        if (this.componentFactory.waitingForUidComponentMap.has(component)) continue;
        if (!component.onReady) continue;
        if (component.lazy.onReady) {
          await component.onReady();
        } else {
          component.onReady();
        }
      }

      /* if (rSceneDef.pathsByType("scene")) {
        buildScope.childScenes = rSceneDef.pathsByType("scene");
      } */

      /* this.logger.log(
        "before componentFactory.buildFromScope",
      ); */
      /* for (const component of buildScope.componentDefs) {
        await this.componentFactory.buildFromScope(component);
      } */
      /* const buildComplete = await this.componentFactory.buildFromScope(
        buildScope,
      ); */
      /* this.logger.log(
        "after componentFactory.buildFromScope",
      );
  
      if (!buildComplete) {
        this.logger.warn(
          "something went wrong while parsing the scene",
        );
        return;
      } */

      communication.updateHostMethods();

      scene.initializeConnection();

      if (scene.sceneDef.pathsByType("scene")?.size > 0) {
        return await this.loadChildScenes(scene);
      }
    } catch (error) {
      this.logger.error("failed to load child scenes", error);
      return false;
    }


    return true;
  }

  private async loadSceneDefs(path: NewebPath, name: string): Promise<boolean> {
    const sceneDef = await path.load<SceneDef>();
    if (!sceneDef) {
      this.logger.warn("failed to load scene definition");
      return false;
    }
    const sceneName = this.contextManager.nameFromNamespace(sceneDef.name, sceneDef.namespace, "scene");
    if (name !== sceneName) {
      this.logger.warn("scene name mismatch", name, sceneName);
      return false;
    }
    if (this.app.sceneMap.has(sceneName)) {
      this.logger.debug("scene is already loaded", sceneName);
      return true;
    }
    return true;
  }

  private async loadChildScenes(scene: NewebScene): Promise<boolean> {
    const childPaths = this.createPathMap(scene.sceneDef, "scene");

    const loadResults = await Promise.all(
      Array.from(childPaths.entries()).map(([name, childScene]) =>
        this.loadSceneDefs(childScene, name)
      )
    );

    const allLoaded = loadResults.every(Boolean);
    if (!allLoaded) {
      this.logger.warn("failed to load all child scenes files");
      return false;
    }

    for (const [name, childScene] of childPaths) {
      const sceneDef = await childScene.load<SceneDef>();
      const loaded = await this.buildSceneDef(childScene, sceneDef);
      if (!loaded) {
        this.logger.warn("failed to build child scene", name, sceneDef, childScene.resourceUrl.href);
        return false;
      }
    }

    return true;
  }

  private createPathMap(
    sceneDef: NewebSceneDef,
    pathType: PathTypes
  ): Map<string, NewebPath> {
    const sceneUrl = sceneDef.sceneUrl;
    const pathMap = new Map<string, NewebPath>();
    const pathTypeMap = sceneDef.pathsByType(pathType);
    const base = sceneDef.getBase(pathType);
    if (!pathTypeMap) return pathMap;
    for (const [name, pathDef] of pathTypeMap) {
      if (!pathDef.href) continue;
      const filename = getFilenameFromUrl(pathDef.href);
      let fileDir = `${pathDef.href.replace(filename, "")}`;
      let pathDefUrl: URL;
      if (base) {
        const baseFilename = getFilenameFromUrl(sceneUrl.href);
        if (fileDir) {
          const baseDir = `${sceneUrl.href.replace(baseFilename, "")}`;
          fileDir = baseDir + fileDir;
        } else {
          fileDir = `${sceneUrl.href.replace(baseFilename, "") + base}`;
        }
      }
      if (fileDir) {
        pathDefUrl = new URL(filename, fileDir);
      } else {
        pathDefUrl = new URL(pathDef.href, this.contextManager.root._url);
      }
      const path = this.pathFactory.buildFromUrl(pathDefUrl, name, sceneDef);
      pathMap.set(name, path);
    }
    return pathMap;
  }

  private configureFromSceneDef(sceneDef: NewebSceneDef) {
    this.configFactory.setMainScene(sceneDef);
    if (sceneDef.fileExtensions) {
      this.contextManager.fileExtensions = sceneDef.fileExtensions;
    }
    if (!this.contextManager.isWorker) {
      if (sceneDef.mode) {
        this.contextManager.mode = sceneDef.mode;
        switch (sceneDef.mode) {
          case "prod":
            this.logger.debug(`Switched to production ${sceneDef.name} ${sceneDef.sceneUrl?.href}`);
            break;
          default:
            this.logger.warn(`switched to ${sceneDef.mode} without any effect`);
        }
      }
    }
  }

  private createBuildScope(
    scene: NewebScene,
    pathMap: Map<string, NewebPath>,
  ): BuildScope | undefined {
    const sceneDef = scene.sceneDef;
    const base = sceneDef.base;
    const buildScope = new BuildScope();

    let moduleBase: string | undefined = base?.module;
    if (!moduleBase) {
      moduleBase = scene.path!.href;
    }

    const entityDefs: EntityDef[] = scene.entityDefs ?? [];
    const MAX_ENTITY_SIZE = this.contextManager.config.maxEntitySize;

    const stack: EntityDef[] = [...entityDefs];
    let parent: NewebEntity | undefined;
    let loopCount = 0;
    const seenIds = new Set();
    while (stack.length > 0) {

      const entityDef = stack.pop()!;
      const entity = this.entityFactory.buildFromDef(entityDef);
      scene.entities.set(entity.id, entity);

      loopCount++;
      if (loopCount > MAX_ENTITY_SIZE) {
        this.logger.warn(`Max Entity Size reached ${MAX_ENTITY_SIZE}, please split your entities into smaller chunks! or change the host config.`, sceneDef.sceneDef);
        return;
      }
      if (entityDef.uid && seenIds.has(entityDef.uid)) {
        this.logger.warn("entity with same uid detected", entityDef.uid, sceneDef.sceneDef);
        return;
      }

      entity.parent = parent;
      parent = entity;

      if (entityDef.uid) {
        scene.entityUidMap.set(entityDef.uid, entity);
      }
      buildScope.entityMap.set(entity.id, entity);
      scene.entities.set(entity.id, entity);

      if (entityDef.components) {
        for (const cdef of entityDef.components) {
          let componentName: string;
          if (typeof cdef.component !== "string") {
            componentName = this.contextManager.nameFromNamespace(cdef.component.name, cdef.component.namespace, "component");
          } else {
            componentName = this.contextManager.parentComponentNameFromSelector(cdef.component);
          }
          if (!componentName) continue;
          const config = cdef.config;
          if (config && config.runtime) {
            if (this.runtime !== config.runtime) {
              this.logger.debug("skipped component def with other runtime", cdef);
              continue;
            }
          }
          if (!pathMap.has(componentName)) {
            this.logger.warn("path is missing", sceneDef.name, componentName, cdef, sceneDef);
            continue;
          }
          const scope = config?.scope ?? "entity";
          const componentDef = this.componentDefFactory(
            cdef,
            pathMap.get(componentName)!,
          );
          switch (scope) {
            case "app":
              buildScope.componentDefsApp.add(componentDef);
              break;
            case "thread":
              buildScope.componentDefsThread.add(componentDef);
              break;
            case "scene":
              buildScope.componentDefsScene.set(entity, componentDef);
              entity.componentDefs.set(componentDef.selector, componentDef);
              break;
            case "entity":
              buildScope.componentDefsEntity.set(componentDef, entity);
              entity.componentDefs.set(componentDef.selector, componentDef);
              break;
            default:
              this.logger.warn("unknown scope type", scope, componentDef);
          }
        }
      }
    }

    return buildScope;
  }

  async destroyScene(scene: NewebScene) {
    try {
      for (const component of scene.components.values()) {
        if (component.onDestroy) {
          await component.onDestroy();
        }
      }
      scene.components.clear();
    } catch (e) {
      this.logger.warn("something went wrong on Destroy", e);
    }
  }
}
