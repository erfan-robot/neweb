import type {
  NewebContextManager,
  NewebObject,
  UUIDDef,
  NewebCommunication,
  NewebOptions,
  NewebSceneDef,
  SceneConfigParent,
} from "./../index.d.ts";

export class NewebConfig implements NewebObject {
  public static objectName: string = "NewebConfig";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebConfig.objectName;
  }

  get mainScene(): NewebSceneDef {
    return this._mainScene;
  }

  set mainScene(scene: NewebSceneDef) {
    if (this._mainScene) return;
    this._mainScene = scene;
    const config = (scene.sceneDef as { config: SceneConfigParent }).config;
    if (!config) return;
    this.updateConfig(config);
  }

  public engineId: UUIDDef;
  public hostConfig?: SceneConfigParent["hostConfig"];
  public clientConfig?: SceneConfigParent["clientConfig"];
  public isHost: boolean;
  public hostUrl: string | undefined;
  public hostWsUrl: string | undefined;
  public singleThreaded: boolean = false;
  public maxEntitySize: number = 100_000;
  public mode: SceneConfigParent["mode"] | undefined;
  public credentials: SceneConfigParent["thread"]["options"]["credentials"] | undefined;
  public communication: NewebCommunication;

  public readonly config: SceneConfigParent | undefined;
  public readonly options: NewebOptions | undefined;
  public readonly id: number = 0;

  private _mainScene: NewebSceneDef;
  private readonly contextManager: NewebContextManager;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    options: NewebOptions | undefined
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.options = options;
    this.engineId = this.contextManager.engineId;
    this.config = options?.sceneConfig;
    if (this.config) {
      this.updateConfig(this.config as SceneConfigParent);
    }
  }

  private updateConfig(config: SceneConfigParent) {
    this.isHost = config.isHost;
    this.mode = config.mode;
    this.singleThreaded = !!config.singleThread;
    if (config.logger) {
      this.contextManager.loggerOptions = config.logger;
    }
    if (this.isHost) {
      this.hostConfig = config.hostConfig;
    } else if (config.clientConfig) {
      const clientConfig = config.clientConfig;
      this.engineId = clientConfig.engineId ?? this.contextManager.engineId;
      this.hostUrl = clientConfig.host?.url;
      this.hostWsUrl = clientConfig.host?.wsUrl;
      if (clientConfig.uuid) {
        this.engineId = clientConfig.uuid;
      }
    }
    if (config.fileExtensions) {
      this.contextManager.fileExtensions = config.fileExtensions;
    }
    if (config.maxEntitySize) {
      this.maxEntitySize = config.maxEntitySize;
    }
    if (config.thread?.options?.credentials) {
      this.credentials = config.thread.options.credentials;
    }
    if (this.communication) {
      this.communication.updateConfig(this);
    }
  }

}
