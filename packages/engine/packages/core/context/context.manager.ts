import type {
  Neweb,
  NewebApp,
  Runtime,
  NewebObject,
  CreateIdType,
  CreateId,
  NewebConfig,
  NewebFactory,
  UUIDDef,
  NewebPath,
  PathParams,
  NewebOptions,
  NewebServerClientCommunication,
  LoggerOptions,
  SceneConfigParent
} from "./../index.ts";
import {
  NewebAppFactory,
  ComponentLoader,
  NewebConnectionFactory,
  NewebEntityFactory,
  NewebWorkerFactory,
  Logger,
  NewebObservableFactory,
  NewebPathFactory,
  NewebResourceDefFactory,
  NewebResourceFactory,
  NewebRpcFactory,
  NewebSceneDefFactory,
  NewebSceneFactory,
  SceneLoader,
  EventConnectionFactory,
  NewebToolFactory,
  NewebComponentFactory,
  NewebConfigFactory,
  NewebWebsocketFactory,
  NewebHttpFactory,
  NewebServerClientCommunicationFactory,
  ResourceLoader,
  NewebCommunication,
  LibraryLoader,
  NewebUiComponentFactory,
  NewebLibraryFactory,
  newebRuntimeDetection,
  newebNameFromNamespace,
  newebNameParser,
  newebIsChildSelector,
  newebParentComponentNameFromSelector,
  newebChildComponentNameFromSelector,
  newebGenerateRandomId
} from "./../index.ts";
import { newebFactory } from "../thread/index.ts";

export type LogType = { create: number, from: CreateIdType, for?: CreateIdType };

export class NewebContextManager implements NewebObject {
  public static objectName: string = "NewebContextManager";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebContextManager.objectName;
  }

  get methods() {
    return this.rpcFactory.localMethodMap;
  }

  get hostUrl(): string | undefined {
    return this.config?.hostUrl;
  }

  get hostWsUrl(): string | undefined {
    return this.config?.hostWsUrl;
  }

  get isHost(): boolean {
    return this.config?.isHost;
  }

  get mode() {
    return this._mode;
  }

  public log: LogType[] = [];

  public createId: CreateId = (context: CreateIdType) => {
    this.log.push({ create: this.lastId, from: context });
    return this.lastId++;
  };

  public getLogger = (context: CreateIdType) => new Logger(context);

  set loggerOptions(options: LoggerOptions) {
    Logger.options = options;
  }

  set mode(mode: SceneConfigParent["mode"] | undefined) {
    if (!this._mode) {
      this._mode = mode;
      this.logger.debug(`Mode changed from ${this._mode} to ${mode}`);
    } else {
      this.logger.warn(`Mode reset not allowed ${this._mode} not switch to ${mode}!`);
    }
  }

  public readonly generateRandomId = newebGenerateRandomId;
  public readonly nameParser = newebNameParser;
  public readonly nameFromNamespace = newebNameFromNamespace;
  public readonly isChildSelector = newebIsChildSelector;
  public readonly parentComponentNameFromSelector = newebParentComponentNameFromSelector;
  public readonly childComponentNameFromSelector = newebChildComponentNameFromSelector;

  public static readonly runtimeKey: string = "neweb.core.runtime";

  public static readonly detectRuntime = () => newebRuntimeDetection(this.runtimeKey);

  public fileExtensions: SceneConfigParent["fileExtensions"] | undefined;
  public newebFactory: NewebFactory;
  public root: NewebPath | undefined;

  public readonly engineId: UUIDDef;
  public readonly app: NewebApp;
  public readonly neweb: Neweb;
  public readonly runtime: Runtime;
  public readonly id: number;
  public readonly isWorker: boolean;
  public readonly threadName: string;
  public readonly communication: NewebCommunication;
  public readonly serverClientCommunication: NewebServerClientCommunication;
  public readonly engineUrl: string;
  public readonly componentFactory: NewebComponentFactory;
  public readonly config: NewebConfig;

  private readonly libraryFactory: NewebLibraryFactory;
  private readonly componentLoader: ComponentLoader;
  private readonly sceneLoader: SceneLoader;
  private readonly resourceLoader: ResourceLoader;
  private readonly sceneFactory: NewebSceneFactory;
  private readonly sceneDefFactory: NewebSceneDefFactory;
  private readonly resourceDefFactory: NewebResourceDefFactory;
  private readonly resourceFactory: NewebResourceFactory;
  private readonly entityFactory: NewebEntityFactory;
  private readonly pathFactory: NewebPathFactory;
  private readonly rpcFactory: NewebRpcFactory;
  private readonly workerFactory: NewebWorkerFactory;
  private readonly appFactory: NewebAppFactory;
  private readonly observableFactory: NewebObservableFactory;
  private readonly connectionFactory: NewebConnectionFactory;
  private readonly eventConnectionFactory: EventConnectionFactory;
  private readonly websocketFactory: NewebWebsocketFactory;
  private readonly httpFactory: NewebHttpFactory;
  private readonly serverClientCommunicationFactory: NewebServerClientCommunicationFactory;
  private readonly configFactory: NewebConfigFactory;
  private readonly uiComponentFactory: NewebUiComponentFactory;
  private readonly libraryLoader: LibraryLoader;
  private readonly toolFactory: NewebToolFactory;

  private _mode: SceneConfigParent["mode"] | undefined;
  private lastId: number = 0;
  private logger: Logger;

  constructor(neweb: Neweb, options: NewebOptions | undefined) {
    this.newebFactory = newebFactory;
    this.newebFactory.stop();
    this.lastId = 0;
    this.id = 0;
    this.engineUrl = neweb.url;
    this.neweb = neweb;
    this.engineId = neweb.engineId;
    this.runtime = neweb.runtime;
    this.isWorker = neweb.isWorker;
    if (this.isWorker) {
      Logger.runtime = neweb.runtime;
    }
    this.threadName = neweb.threadName;
    this.logger = this.getLogger(this);
    this.observableFactory = new NewebObservableFactory(this.createId(this), this);
    this.rpcFactory = new NewebRpcFactory(this.createId(this), this);
    this.sceneLoader = new SceneLoader(this.createId(this), this);
    this.libraryFactory = new NewebLibraryFactory(this.createId(this), this);
    this.libraryLoader = new LibraryLoader(this.createId(this), this, this.libraryFactory);
    this.configFactory = new NewebConfigFactory(this.createId(this), this, options);
    this.uiComponentFactory = new NewebUiComponentFactory(this.createId(this), this);
    this.config = this.configFactory.build();
    this.workerFactory = new NewebWorkerFactory(
      this.createId(this),
      this,
    );
    this.websocketFactory = new NewebWebsocketFactory(this.createId(this), this, this.rpcFactory);
    this.httpFactory = new NewebHttpFactory(this.createId(this), this, this.rpcFactory);
    this.communication = new NewebCommunication(
      this.createId(this),
      this,
      this.workerFactory,
      this.rpcFactory,
      this.config,
    );
    this.serverClientCommunicationFactory = new NewebServerClientCommunicationFactory(
      this.createId(this),
      this,
      this.rpcFactory,
      this.websocketFactory,
      this.httpFactory
    );
    this.serverClientCommunication = this.serverClientCommunicationFactory.build(this.communication);
    this.communication.serverClientCommunication = this.serverClientCommunication;
    this.config.communication = this.communication;
    this.communication.updateConfig(this.config);
    this.rpcFactory.communication = this.serverClientCommunication;
    this.workerFactory.communication = this.communication;
    this.workerFactory.workerConnection.communication = this.communication;
    this.sceneDefFactory = new NewebSceneDefFactory(this.createId(this), this);
    this.eventConnectionFactory = new EventConnectionFactory(
      this.createId(this),
      this,
      this.observableFactory
    );
    this.componentLoader = new ComponentLoader(this.createId(this), this);
    this.entityFactory = new NewebEntityFactory(
      this.createId(this),
      this,
    );
    this.resourceDefFactory = new NewebResourceDefFactory(
      this.createId(this),
      this,
    );
    this.resourceFactory = new NewebResourceFactory(
      this.createId(this),
      this,
      this.observableFactory,
      this.resourceDefFactory,
    );
    this.componentFactory = new NewebComponentFactory(
      this.createId(this),
      this,
      this.observableFactory,
      this.libraryFactory,
      this.rpcFactory,
      this.resourceFactory,
      this.uiComponentFactory
    );
    this.httpFactory.componentFactory = this.componentFactory;
    this.websocketFactory.componentFactory = this.componentFactory;
    this.uiComponentFactory.componentFactory = this.componentFactory;
    this.connectionFactory = new NewebConnectionFactory(
      this.createId(this),
      this,
      this.componentLoader,
      this.resourceFactory
    );
    this.resourceLoader = new ResourceLoader(this.createId(this), this, this.resourceFactory);
    this.pathFactory = new NewebPathFactory(
      this.createId(this),
      this,
      this.resourceDefFactory,
      this.sceneLoader,
      this.resourceLoader,
      this.libraryLoader
    );
    this.communication.pathFactory = this.pathFactory;
    this.sceneFactory = new NewebSceneFactory(
      this.createId(this),
      this,
      this.runtime,
      this.componentFactory,
      this.connectionFactory,
      this.pathFactory,
      this.sceneDefFactory,
      this.entityFactory,
      this.rpcFactory,
      this.observableFactory,
      this.eventConnectionFactory,
      this.libraryLoader,
      this.resourceLoader,
      this.resourceFactory,
      this.configFactory
    );
    this.communication.sceneFactory = this.sceneFactory;
    this.appFactory = new NewebAppFactory(
      this.createId(this),
      this,
      this.sceneFactory,
      this.entityFactory
    );
    this.app = this.appFactory.build();
    this.sceneFactory.app = this.app;
    this.eventConnectionFactory.app = this.app;
    this.componentFactory.app = this.app;
    this.communication.app = this.app;

    const remote = options?.worker?.remote;
    if (remote) {
      this.rpcFactory.remoteMethods = remote.methods;
      this.componentFactory.remoteComponents = remote.components;
    }

    this.toolFactory = new NewebToolFactory(
      this.createId(this),
      this,
      this.observableFactory,
      this.pathFactory,
      this.workerFactory,
      this.sceneFactory,
      this.resourceFactory,
      this.rpcFactory,
      this.libraryFactory,
      this.componentFactory,
      this.uiComponentFactory
    );
    this.componentFactory.toolFactory = this.toolFactory;
  }

  createPath(params: PathParams): NewebPath {
    return this.pathFactory.buildDynamic(params);
  }

  async buildRoot(url: URL) {
    if (this.app.pathUrlMap.has(url.href)) {
      this.logger.warn("url is already loaded", url.href);
      throw new Error("[ContextManager] url is already loaded");
    }
    this.logger.debug("loading scene", url.href);
    try {
      const buildScope = await this.sceneFactory.buildRoot(url);
      if (!buildScope) {
        this.logger.warn("loading scene faild", url.href);
        throw new Error("[ContextManager] loading scene faild check logs");
      }
    } catch (error) {
      this.logger.error("error while loading scene", error);
      throw new Error("[ContextManager] error while loading scene");
    }

    return true;
  }

  async destroy() {
    await this.communication.destroyOwnedWorkers();
    this.communication.close();
    await this.workerFactory.destroy();
    this.serverClientCommunication.httpConnection.close();
    this.serverClientCommunication.websocketConnection.close();
    const errors: Error[] = [];
    try {
      for (const scene of this.app.sceneMap.values()) {
        this.logger.debug("destroying scene started", scene.name);
        errors.push(...await this.sceneFactory.destroyScene(scene));
        this.logger.debug("destroying scene finished", scene.name);
      }
    } catch (e) {
      this.logger.error("error while destroy", e);
      errors.push(e as Error);
    } finally {
      const persistent=new Set([...this.app.scene.components.values(),...this.app.components.values()]);
      for(const component of persistent){
        try{await component.onDestroy?.();}catch(cause){errors.push(cause instanceof Error?cause:new Error(String(cause)));}
        finally{component.onDestroy=undefined;component.ready=false;component.componentMeta?.componentsById.delete(component.id);}
      }
      this.app.sceneMap.clear();
      for (const scope of [this.app, this.app.scene]) {
        for (const connection of scope.connections.values()) connection.destroy();
        scope.connections.clear();
        for(const resource of scope.resources.values()) resource.destroy();
        scope.resources.clear();
        for(const values of [scope.inputs,scope.events,scope.signals]){for(const observable of values.values())observable.destroy();values.clear();}
        scope.components.clear();
      }
    }
    return errors.length ? errors : undefined;
  }

  getFileExtension(href: string, fileExtensions: SceneConfigParent["fileExtensions"]): string {
    let extension = fileExtensions?.extension;
    if (!extension) return href;
    const modify = fileExtensions?.modify;
    if (modify?.replace !== undefined) {
      extension = typeof modify.replace === "string"
        ? modify.replace : extension.replace(modify.replace[0], modify.replace[1]);
    } else if (modify) {
      extension = `${modify.pre ?? ""}${extension}${modify.post ?? ""}`;
    }
    if (!extension) return href;
    const suffix = extension.startsWith(".") ? extension : "." + extension;
    const boundary = href.search(/[?#]/);
    const path = boundary >= 0 ? href.slice(0, boundary) : href;
    const tail = boundary >= 0 ? href.slice(boundary) : "";
    const changed = /\.(ts|tsx|js|jsx)$/.test(path) ? path.replace(/\.(ts|tsx|js|jsx)$/, suffix) : path + suffix;
    return changed + tail;
  }
}
