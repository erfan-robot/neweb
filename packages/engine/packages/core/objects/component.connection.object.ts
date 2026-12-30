import type {
  ComponentApi,
  ComponentConfiguration,
  ComponentLoader,
  NewebContextManager,
  Logger,
  NewebPath,
  NewebObject,
  RpcMethod,
  ComponentMapType,
  NewebResourceFactory,
  ResourceSetType,
  NewebComponent,
  ComponentInfo
} from "./../index.d.ts";
import { isAsyncFunction, isClass, isFunction } from "./../index.ts";
/* export type BuildInfo = ComponentConnection & { ref: unknown }; */

export class NewebComponentConnection implements NewebObject {
  public static objectName: string = "NewebComponentConnection";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebComponentConnection.objectName;
  }

  get componentApi(): ComponentApi | undefined {
    return this._componentApi;
  }

  get componentMap(): ComponentMapType | undefined {
    return this._componentApi?.childComponents;
  }

  get mainComponent() {
    return this._componentApi?.mainComponent;
  }

  get mainComponentName() {
    return this._mainComponentName;
  }

  get isRightRuntime() {
    return this._isRightRuntime;
  }

  get resources(): ResourceSetType | undefined {
    return this._componentApi?.resources;
  }

  get methods(): Set<RpcMethod> | undefined {
    return this._methods;
  }

  public path: NewebPath;
  public readonly id: number = 0;

  private _componentApi: ComponentApi | undefined;
  private logger: Logger;
  private contextManager: NewebContextManager;
  private componentLoader: ComponentLoader;
  private resourceFactory: NewebResourceFactory;
  private componentInfoMap = new Map<string, ComponentInfo>();
  private _isRightRuntime: boolean | undefined;
  private _mainComponentName: string | undefined;
  private _isLoaded: boolean | undefined;
  private _methods: Set<RpcMethod> | undefined;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    componentLoader: ComponentLoader,
    resourceFactory: NewebResourceFactory,
    path: NewebPath
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.componentLoader = componentLoader;
    this.resourceFactory = resourceFactory;
    this.path = path;
    this.logger = this.contextManager.getLogger(this);
  }

  async load(): Promise<ComponentApi | undefined> {
    if (this._componentApi) return this._componentApi;
    if (!this.path || !this.path.resourceUrl) return;
    if (this._isLoaded) return this._componentApi;
    try {
      const api = await this.componentLoader.loadComponentFromUrl(
        this.path.resourceUrl
      );
      if (!api) return;
      const componentRuntime = api.runtime;
      if (componentRuntime) {
        this._isRightRuntime = componentRuntime === this.contextManager.runtime;
      } else {
        this._isRightRuntime = true;
      }
      this._isLoaded = true;
      this._componentApi = api;
      this._mainComponentName = api.mainComponent.config.name;
      if (api.methods.size > 0) {
        this._methods = new Set(api.methods);

      }
    } catch (e) {
      this.logger.warn("could not load Component from connection", e);
      return;
    }
    return this._componentApi;
  }

  createInfo(name: string): ComponentInfo {
    if (!this._componentApi) throw new Error("Component API has not been loaded");
    const api = this._componentApi;
    let info = this.componentInfoMap.get(name);
    if (info) return info;
    let { component, config } = api.mainComponent;
    if (!this._mainComponentName) {
      this._mainComponentName = this.contextManager.nameFromNamespace(config.name, config.namespace, "component");
    }
    if (config.name !== name) {
      const childConfig = api.configs.get(name);
      const child = api.childComponents.get(name);
      if (!childConfig || !child) throw new Error(`Unknown child component: ${name}`);
      config = childConfig;
      component = child;
    }
    if (!component) {
      this.logger.warn(
        "something goes wrong can not find regiered component anymore",
        name,
        api.childComponents
      );
      throw new Error(
        "something goes wrong can not find regiered component anymore"
      );
    }
    let type: ComponentInfo["componentType"];
    let constructorName: string;
    if (isAsyncFunction(component)) {
      type = "AsyncFunction";
      constructorName = component.constructor.name;
    } else if (isClass(component)) {
      type = "Class";
      constructorName = component.constructor.name;
    } else if (isFunction(component)) {
      type = "function";
      constructorName = component.constructor.name;
    } else {
      this.logger.warn("component must be a function, async function or class", component);
      throw new Error("Invalid component constructor");
    }
    info = {
      get url() {
        return api.url();
      },
      get objectName() {
        return constructorName;
      },
      id: this.contextManager.createId(this),
      version: api.version(),
      name,
      config,
      componentType: type,
      componentConstructor: component,
      namespace: config.namespace,
      runtime: api.runtime,
    };
    this.componentInfoMap.set(name, info);
    return info;
  }
}
