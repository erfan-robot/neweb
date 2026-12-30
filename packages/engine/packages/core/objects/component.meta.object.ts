import type {
  NewebContextManager,
  NewebObject,
  Logger,
  NewebComponentObject,
  CreateRpcCallConfig,
  NewebComponent,
  NewebComponentConnection,
  SerializedComponentInfo,
  RpcMethod,
  NewebComponentMetaInfo,
  ComponentDictionaryByGroup,
  ComponentSelectorString,
  SerializedComponent,
  ComponentMetaRefParams,
} from "./../index.d.ts";


export class NewebComponentMeta implements NewebObject, SerializedComponent {
  public static objectName: string = "NewebComponentMeta";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebComponentMeta.objectName;
  }

  get serialized(): SerializedComponent {
    return {
      name: this.name,
      selector: this.selector
    };
  }

  get isMain(): boolean {
    return !!this.mainComponent;
  }

  public name: string;
  public readonly selector: ComponentSelectorString;

  public readonly id: number = 0;

  public componentPath?: string;
  public info?: SerializedComponentInfo;
  public metaInfo?: NewebComponentMetaInfo;
  public componentsById: Map<number, NewebComponentObject> = new Map();
  public connection: NewebComponentConnection | undefined;
  public componentConstructor?: NewebComponent;
  public mainComponent: NewebComponentMeta | undefined;
  public componentDictionary: ComponentDictionaryByGroup = new Map();
  public componentUidMap: Map<string | number, NewebComponentObject> = new Map();
  public methods: Set<RpcMethod> | undefined;

  public onBuild?: (component: NewebComponentMeta, config?: CreateRpcCallConfig) => Promise<NewebComponentObject | undefined>;
  public checkBuild?: (component: NewebComponentMeta, config?: CreateRpcCallConfig) => boolean;
  public createSelectorString?: (selector: ComponentSelectorString) => string;
  private logger: Logger;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    selector: ComponentSelectorString,
    name: string,
  ) {
    this.id = id;
    this.name = name;
    this.selector = selector;
    this.logger = contextManager.getLogger(this);
  }

  async build<T>(config?: CreateRpcCallConfig): Promise<T | undefined> {
    if (!this.onBuild || (this.checkBuild && !this.checkBuild(this, config))) return;
    if (config?.local) {
      if (!this.connection) {
        this.logger.debug("No connection available for local build");
        return;
      }
    }
    const buildInfo = await this.onBuild(this, config);
    if (buildInfo) {
      if (buildInfo.uid !== undefined) {
        this.componentUidMap.set(buildInfo.uid, buildInfo);
      }
      this.componentsById.set(buildInfo.id, buildInfo);
      return buildInfo.ref as T;
    }
  }

  async destroy(params: Exclude<ComponentMetaRefParams, "group">): Promise<boolean> {
    let component: NewebComponentObject | undefined;
    try {
      const { uid } = params;
      if (uid !== undefined) {
        component = this.componentUidMap.get(uid);
      }
      if (component && component.onDestroy) {
        await component.onDestroy();
      }
      return true;
    } catch (error) {
      this.logger.error("Error destroying component:", component, error);
      return false;
    }
  }

  ref<T>(params?: ComponentMetaRefParams): T | undefined {
    if (!params) return this.componentConstructor as T;
    const { uid, group } = params;
    if (uid !== undefined) {
      return this.componentUidMap.get(uid) as T;
    } else if (group) {
      return this.componentDictionary.get(group) as T;
    }
  }
}