import type {
  NewebContextManager,
  NewebObject,
  Logger,
  CreateRpcCallConfig,
  ComponentBuilder,
  CreateComponentBuilder,
  NewebApp,
  NewebComponentConnection,
  ConnectionApi,
  NewebEntity,
  NewebScene,
  InjectTypes,
  InjectResult,
  NewebObservableFactory,
  Observable,
  NewebToolFactory,
  NewebComponentDef,
  NewebRpcFactory,
  NewebResourceFactory,
  EntityInputDef,
  SceneInputDef,
  EntityEventDef,
  SceneEventDef,
  EntitySignalDef,
  SceneSignalDef,
  NewebPath,
  Hooks,
  Class,
  FunctionComponent,
  LazyFunction,
  ComponentSelectorString,
  ComponentDictionaryByGroup,
  FindComponent,
  GetComponentParam,
  FindComponentReturnType,
  NewebLibraryFactory,
  NewebUiComponentFunction,
  NewebUiComponentFactory,
  NewebUiComponentRenderer,
  NewebUid,
  ComponentType,
  ComponentDictionaryByType,
  ComponentUUID,
  SerializedComponentInfo,
  RemoteConnection,
  NewebUiComponentManager
} from "../index.ts";
import {
  isPromiseLike,
  NewebComponentMeta,
  NewebComponentObject
} from "../index.ts";

export class NewebComponentFactory implements NewebObject {
  public static objectName: string = "NewebComponentFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebComponentFactory.objectName;
  }

  get hostUrl() {
    return this.contextManager.hostUrl;
  }

  public readonly newebComponentMetaFactory = (selector: ComponentSelectorString, name: string) => {
    const componentMeta = new NewebComponentMeta(this.contextManager.createId(this), this.contextManager, selector, name);
    componentMeta.componentUidMap = this.componentUidMap;
    componentMeta.componentDictionary = this.componentDictionaryByGroup;
    return componentMeta;
  };

  public readonly newebComponentObjectFactory = (componentMeta: NewebComponentMeta) => {
    const component = new NewebComponentObject(this.contextManager.createId(this));
    component.componentMeta = componentMeta;
    component.componentConstructor = componentMeta.componentConstructor;
    if (componentMeta.info) {
      component.name = componentMeta.info.name;
      component.namespace = componentMeta.info.namespace;
      component.config = componentMeta.info.config;
      component.runtime = componentMeta.info.runtime;
      component.componentType = componentMeta.info.componentType;
      component.info = componentMeta.info;
    }
    //component.info = componentMeta.info;
    return component;
  }

  public readonly newebComponentObjectFactoryFromUid = (uid: string | number) => {
    const component = new NewebComponentObject(this.contextManager.createId(this));
    component.uid = uid;
    return component;
  }

  public readonly componentFromBuilder = (component: CreateComponentBuilder): ComponentSelectorString => {
    let componentName = component.name;
    if (component.namespace) {
      componentName = `${component.namespace.name}.${component.name}`;
      if (component.namespace.package) {
        componentName = `${component.namespace.name}.${component.namespace.package}.${component.name}`;
      }
    }
    if (component.child) {
      componentName = `${componentName}::select(${component.child})`;
    } else {
      componentName = `${componentName}::default`;
    }
    return this.contextManager.nameParser(componentName) as ComponentSelectorString;
  };

  public readonly selectorFromBuilder = (component: ComponentBuilder): ComponentSelectorString => {
    if (typeof component !== "string") {
      return this.componentFromBuilder(component);
    }
    return component;
  };

  public readonly onBuild = async (component: NewebComponentMeta, config?: CreateRpcCallConfig): Promise<NewebComponentObject | undefined> => {
    if (component.connection) {
      return await this.onBuild(component, config);
    }
    return;
  };

  public readonly checkBuild = (component: NewebComponentMeta, config?: CreateRpcCallConfig): boolean => {
    if (config) {
      if (config.local && !component.connection) return false;
    }
    return true;
  };

  public readonly getComponentName = (selector: ComponentSelectorString): string => {
    const match = selector.match(NewebComponentFactory.parentSelectorMatcher);
    return match ? match[1] : selector;
  }

  public readonly getChildComponentName = (selector: ComponentSelectorString): string | undefined => {
    const match = selector.match(NewebComponentFactory.childSelectorMatcher);
    return match ? match[1] : undefined;
  }

  public readonly getParentComponent = (component: ComponentBuilder): string => {
    if (typeof component !== "string") {
      let componentName = component.name;
      if (component.namespace) {
        componentName = `${component.namespace.name}.${component.name}`;
        if (component.namespace.package) {
          componentName = `${component.namespace.name}.${component.namespace.package}.${component.name}`;
        }
      }
      return componentName;
    }
    return this.getComponentName(component);
  }

  public readonly getChildComponent = (component: ComponentBuilder): string | undefined => {
    if (typeof component !== "string") {
      return component.child;
    }
    return this.getChildComponentName(component);
  }

  public readonly getDictionary = (type: ComponentType) => {
    let registeredTypeMap = this.componentDictionaryByType.get(type);
    if (!registeredTypeMap) {
      registeredTypeMap = new Map();
      this.componentDictionaryByType.set(type, registeredTypeMap);
    }
    return registeredTypeMap;
  }

  public remoteComponents: RemoteConnection["components"] = {};

  public readonly name: string;
  public readonly id: number = 0;
  public readonly waitingForUidComponentMap: Map<NewebComponentObject, Set<NewebUid>> = new Map();
  public readonly uiComponentMap: Map<ComponentSelectorString, NewebUiComponentManager> = new Map();
  public readonly componentDictionaryByType: ComponentDictionaryByType<ComponentType> = new Map();

  public app: NewebApp | undefined;
  public toolFactory: NewebToolFactory;


  private contextManager: NewebContextManager;
  private logger: Logger;
  private waitingForUid: Map<NewebUid, Set<NewebComponentObject>> = new Map();
  private connections: Set<NewebComponentConnection> = new Set();
  private componentUidMap: Map<NewebUid, NewebComponentObject> = new Map();
  private observableFactory: NewebObservableFactory;
  private rpcFactory: NewebRpcFactory;
  private resourceFactory: NewebResourceFactory;
  private componentDictionaryByGroup: ComponentDictionaryByGroup= new Map();

  private libraryFactory: NewebLibraryFactory;
  private uiComponentFactory: NewebUiComponentFactory;
  private uiComponentRenderer: NewebUiComponentRenderer;
  private static readonly parentSelectorMatcher: RegExp = /^([^\:]+)::/;
  private static readonly childSelectorMatcher: RegExp = /::select\(([^)]+)\)/;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    observableFactory: NewebObservableFactory,
    libraryFactory: NewebLibraryFactory,
    rpcFactory: NewebRpcFactory,
    resourceFactory: NewebResourceFactory,
    uiComponentFactory: NewebUiComponentFactory
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.observableFactory = observableFactory;
    this.libraryFactory = libraryFactory;
    this.rpcFactory = rpcFactory;
    this.resourceFactory = resourceFactory;
    this.uiComponentFactory = uiComponentFactory;
    this.name = contextManager.threadName;
    this.logger = contextManager.getLogger(this);
  }

  async registerConnection(connection: NewebComponentConnection) {
    try {
      if (this.connections.has(connection)) return;
      this.connections.add(connection);
      const api = await connection.load();
      const { component: mainComponent, config } = api.mainComponent;
      if (!mainComponent) return;
      if (config.runtime && config.runtime !== this.contextManager.runtime) return;
      const mainComponentName = this.contextManager.nameFromNamespace(config.name, config.namespace, "component");
      const mainComponentSelector: ComponentSelectorString = `${mainComponentName}::default`;
      const type = config.info?.type ?? "auto";
      const dictionary = this.getDictionary(type);
      let mainComponentMeta = dictionary.get(mainComponentSelector);
      if (!mainComponentMeta) {
        mainComponentMeta = this.newebComponentMetaFactory(mainComponentSelector, mainComponentName);
      } else {
        if (mainComponentMeta?.connection) {
          this.logger.warn(`Component ${mainComponentSelector} is already registered this might be not wanted check, new registration will be ignored`, connection);
        }
        return;
      }

      let info = connection.createInfo(config.name);
      mainComponentMeta.info = info;
      mainComponentMeta.connection = connection;
      mainComponentMeta.componentConstructor = mainComponent;
      mainComponentMeta.methods = connection.methods;
      if (config.info) {
        mainComponentMeta.metaInfo = config.info;
      }
      if (config.groups) {
        this.addToGroupDictionary(config.groups, mainComponentMeta);
      }
      dictionary.set(mainComponentSelector, mainComponentMeta);

      const childComponentMap = api.childComponents;
      if (!childComponentMap) return;
      for (let [componentName, component] of childComponentMap) {
        const childInfo = connection.createInfo(componentName);
        componentName = this.contextManager.nameFromNamespace(componentName, childInfo.namespace, "component");
        let componentSelector = componentName as ComponentSelectorString;
        componentSelector = `${mainComponentName}::select(${componentSelector})`;
        let componentMeta = dictionary.get(componentSelector);
        if (!componentMeta) {
          componentMeta = this.newebComponentMetaFactory(componentSelector, componentName);
        } else {
          if (componentMeta?.connection) {
            this.logger.warn(`Component ${mainComponentSelector} is already registered this might be not wanted check, new registration will be ignored`, connection);
            continue;
          }
        }
        const childConfig = childInfo.config;
        componentMeta.info = childInfo;
        componentMeta.componentConstructor = component;
        componentMeta.connection = connection;
        componentMeta.mainComponent = mainComponentMeta;
        if (childConfig.info) {
          componentMeta.metaInfo = childConfig.info;
        }
        if (childConfig.groups) {
          this.addToGroupDictionary(childConfig.groups, componentMeta);
        }
        dictionary.set(componentSelector, componentMeta);
      }
      api.reset();
    } catch (error) {
      this.logger.error(`Failed to register connection`, connection, error);
    }
  }

  public registerUiComponent(name: CreateComponentBuilder, component: NewebUiComponentManager) {
    const componentSelector = this.selectorFromBuilder(name);
    let meta = this.uiComponentMap.get(componentSelector);
    if (meta) {
      this.logger.warn(`UI Component ${componentSelector} is already registered`, component);
      return;
    }
    this.getDictionary("ui").set(componentSelector, component as unknown as NewebComponentMeta);
  }

  public createMeta(component: ComponentBuilder, type?: ComponentType) {
    if (!type) {
      type = "auto";
    }
    const dictionary = this.getDictionary(type);
    const componentSelctor = this.selectorFromBuilder(component);
    let meta = dictionary.get(componentSelctor);
    if (meta) {
      return meta;
    }
    let componentName: string = component as string;
    if (typeof component !== "string") {
      if (component.child) {
        componentName = this.contextManager.nameFromNamespace(component.child, component.namespace, "component");
      } else {
        componentName = this.contextManager.nameFromNamespace(component.name, component.namespace, "component");
      }
    }
    meta = new NewebComponentMeta(this.contextManager.createId(this), this.contextManager, componentSelctor, componentName);
    dictionary.set(componentSelctor, meta);
    return meta;
  }

  public async createComponent(
    scene: NewebScene,
    entity: NewebEntity,
    componentDef: NewebComponentDef,
    componentMeta: NewebComponentMeta
  ): Promise<NewebComponentObject | undefined> {
    let connection: NewebComponentConnection | undefined = componentMeta.connection;
    if (!connection) {
      return;
    }

    let component: NewebComponentObject;
    let uid: string | number | undefined = componentDef.uid;
    if (uid) {
      component = this.componentUidMap.get(uid);
    }
    if (!component) {
      component = this.newebComponentObjectFactory(componentMeta);
      if (uid) {
        component.uid = uid;
        this.componentUidMap.set(uid, component);
      }
    }

    component.scene = scene;
    component.entity = entity;
    component.componentDef = componentDef;
    const info = componentMeta.info;
    component.info = info;

    try {
      const componentConnection = this.createConnection(scene, entity, componentDef, component, componentMeta);
      const api = connection.componentApi;
      let componentInstance: Hooks;
      componentConnection.lazyHooks = {
        onInit: (callback) => component.onInit = () => {
          try {
            callback();
            component.onInit = undefined;
          } catch (error) {
            this.logger.error("onInit failed", component.name, error);
          }
        },
        onReady: (callback) => component.onReady = () => {
          try {
            callback();
            component.onReady = undefined;
          } catch (error) {
            this.logger.error("onReady failed", component.name, error);
          }
        },
        onDestroy: (callback) => component.onDestroy = () => {
          try {
            callback();
            component.onDestroy = undefined;
          } catch (error) {
            this.logger.error("onDestroy failed", component.name, error);
          }
        },
      }
      api.connect(componentConnection);

      const componentConstructor = componentMeta.componentConstructor;
      component.componentConstructor = componentConstructor;
      switch (info.componentType) {
        case "Class": {
          componentInstance = new (componentConstructor as Class)();
          if (componentInstance.onInit) {
            if (isPromiseLike(componentInstance.onInit)) {
              component.lazy.onInit = true;
            }
            component.onInit = componentInstance.onInit.bind(componentInstance);
          }
          if (componentInstance.onReady) {
            if (isPromiseLike(componentInstance.onReady)) {
              component.lazy.onReady = true;
            }
            component.onReady = componentInstance.onReady.bind(componentInstance);
          }
          if (componentInstance.onDestroy) {
            if (isPromiseLike(componentInstance.onDestroy)) {
              component.lazy.onDestroy = true;
            }
            component.onDestroy = componentInstance.onDestroy.bind(componentInstance);
          }
          component.ref = componentInstance;
          break;
        }
        case "function": {
          component.ref = (componentConstructor as FunctionComponent)();
          break;
        }
        case "AsyncFunction": {
          component.ref = await (componentConstructor as LazyFunction)();
          break;
        }
        default: {
          this.logger.warn("unknown component type", info.name, info);
          throw new Error("unknown component type");
        }
      }
      api.disconnect();

      if (componentMeta.methods && componentMeta.methods.size) {
        this.rpcFactory.registerComponentMeta(componentMeta);
      }

      componentMeta.componentsById.set(component.id, component);
      if (uid) {
        this.updateWaitingForComponent(uid);
      }

    } catch (error) {
      this.logger.warn("building component failed", info.name, info, error);
    }

    return component;
  }

  private addToGroupDictionary(groups: string[], componentMeta: NewebComponentMeta) {
    for (const group of groups) {
      let registeredGroup = this.componentDictionaryByGroup.get(group);
      if (!registeredGroup) {
        registeredGroup = new Map();
        this.componentDictionaryByGroup.set(group, registeredGroup);
      }
      registeredGroup.set(componentMeta.selector, componentMeta);
    }
  }

  private async updateWaitingForComponent(uid: string | number) {
    const waitingSet = this.waitingForUid.get(uid);
    if (waitingSet && waitingSet.size) {
      for (const waitingComponent of waitingSet) {
        const waitingComponentSet = this.waitingForUidComponentMap.get(waitingComponent);
        if (!waitingComponentSet) {
          this.logger.warn("waiting for component missing", waitingComponent);
          continue;
        }
        waitingComponentSet.delete(uid);
        if (waitingComponentSet.size !== 0) continue;
        if (waitingComponent?.onReady) {
          if (waitingComponent.lazy.onReady) {
            await waitingComponent.onReady();
          } else {
            waitingComponent.onReady();
          }
        }
        this.waitingForUidComponentMap.delete(waitingComponent);
      }
    }
    this.waitingForUid.delete(uid);
  }

  private createConnection(
    scene: NewebScene,
    entity: NewebEntity,
    componentDef: NewebComponentDef,
    component: NewebComponentObject,
    componentMeta: NewebComponentMeta,
  ) {
    const app = this.contextManager.app;
    let metaInfo = componentMeta.metaInfo;
    if (!metaInfo) {
      componentMeta.metaInfo = {
        type: "auto",
        componentType: component.info.componentType,
        injects: {},
        uses: {}
      }
      metaInfo = componentMeta.metaInfo;
    }
    const inject = <T extends InjectTypes>(type: T): InjectResult<T> => {
      if (metaInfo.type === "auto") metaInfo.injects[type] = true;
      switch (type) {
        case "app": {
          return app as InjectResult<T>;
        }
        case "logger": {
          const logger = this.contextManager.getLogger(componentMeta);
          return logger as InjectResult<T>;
        }
        case "tool": {
          return this.toolFactory.buildTool(componentMeta.info, scene) as InjectResult<T>;
        }
        case "meta": {
          return componentMeta as InjectResult<T>;
        }
        case "config": {
          return this.contextManager.config as InjectResult<T>;
        }
        case "scene": {
          return scene as InjectResult<T>;
        }
        case "entity": {
          return entity as InjectResult<T>;
        }
        case "componentDef": {
          return componentDef as InjectResult<T>;
        }
        case "libraries": {
          return this.libraryFactory.getLibrary() as InjectResult<T>;
        }
        default: {
          this.logger.warn("Unknown component injection", type);
          return undefined as InjectResult<T>;
        }
      }
    }
    const getComponent: FindComponent = <T extends GetComponentParam>(componentBuilder: T): FindComponentReturnType<T> => {
      if (metaInfo.type === "auto") metaInfo.uses.getComponent = true;
      switch (componentBuilder.by) {
        case "uid": {
          let componentObject = this.componentUidMap.get(componentBuilder.uid);
          if (componentObject) return componentObject as FindComponentReturnType<T>;
          componentObject = this.newebComponentObjectFactoryFromUid(componentBuilder.uid);
          this.componentUidMap.set(componentBuilder.uid, componentObject);
          if (!componentObject.componentConstructor) {
            const waitingSet = this.waitingForUid.get(componentBuilder.uid);
            if (waitingSet) {
              waitingSet.add(componentObject);
            } else {
              this.waitingForUid.set(componentBuilder.uid, new Set([component]));
            }
            const waitingComponent = this.waitingForUidComponentMap.get(componentObject);
            if (waitingComponent) {
              waitingComponent.add(componentBuilder.uid);
            } else {
              this.waitingForUidComponentMap.set(component, new Set([componentBuilder.uid]));
            }
          }
          return component as FindComponentReturnType<T>;
        }
        case "group": {
          return this.componentDictionaryByGroup.get(componentBuilder.group) as FindComponentReturnType<T>;
        }
        case "name": {
          const selector = this.selectorFromBuilder(componentBuilder.name);
          return this.createMeta(selector) as FindComponentReturnType<T>;
        }
        case "type": {
          switch (componentBuilder.type) {
            case "ui": {
              return this.uiComponentMap as FindComponentReturnType<T>;
            }
            default: {
              return this.componentDictionaryByType.get(componentBuilder.type) as FindComponentReturnType<T>;
            }
          }
        }
        default: {
          this.logger.warn("Unknown component lookup", componentBuilder);
          return undefined as FindComponentReturnType<T>;
        }
      }
    };
    const createRpc: ConnectionApi["createRpc"] = (method, params?) => {
      return this.rpcFactory.build(method, params);
    };
    const getResource: ConnectionApi["getResource"] = (resourceDefConfig) => {
      if (metaInfo.type === "auto") metaInfo.uses.getResource = true;
      return this.resourceFactory.getResource(scene, entity, resourceDefConfig);
    };
    const createInput: ConnectionApi["createInput"] = (inputBuilder, params) => {
      if (metaInfo.type === "auto") metaInfo.uses.inputs = true;
      let inputName: string;
      if (typeof inputBuilder !== "string") {
        inputName = this.contextManager.nameFromNamespace(inputBuilder.name, inputBuilder.namespace, "input");
      } else {
        inputName = this.contextManager.nameParser(inputBuilder);
      }
      let data = params.data;
      let scope = params.scope ?? "scene";
      let overwrite: EntityInputDef | SceneInputDef | undefined;
      overwrite = scene.sceneDef.inputByName(inputName);
      const entityOverwrite = entity.entityDef.inputByName(inputName);
      if (entityOverwrite) {
        overwrite = entityOverwrite;
      }

      if (overwrite) {
        scope = overwrite.scope ?? scope;
      }
      let input: Observable<any> | undefined;
      switch (scope) {
        case "app": {
          input = app.inputs.get(inputName);
          if (input) {
            return input;
          }
          if (typeof overwrite?.data !== "undefined") {
            data = overwrite.data as typeof data;
          }
          input = this.observableFactory.build(inputName, data, "input");
          app.inputs.set(inputName, input);
          break;
        }
        case "thread": {
          input = app.scene.inputs.get(inputName);
          if (input) {
            return input;
          }
          if (typeof overwrite?.data !== "undefined") {
            data = overwrite.data as typeof data;
          }
          input = this.observableFactory.build(inputName, data, "input");
          app.scene.inputs.set(inputName, input);
          break;
        }
        case "scene": {
          input = scene.inputs.get(inputName);
          if (input) {
            break;
          }
          if (typeof overwrite?.data !== "undefined") {
            data = overwrite.data as typeof data;
          }
          input = this.observableFactory.build(inputName, data, "input");
          scene.inputs.set(inputName, input);
          break;
        }
        case "entity": {
          input = entity.inputs.get(inputName);
          if (input) {
            break;
          }
          if (typeof overwrite?.data !== "undefined") {
            data = overwrite.data as typeof data;
          }
          input = this.observableFactory.build(inputName, data, "input");
          entity.inputs.set(inputName, input);
          break;
        }
        default: {
          this.logger.warn("unknown scope", scope, name);
          throw new Error(`[ComponentFactory] unknown scope ${scope}`);
        }
      }
      input.components.add(component);
      return input;
    }
    const createEvent: ConnectionApi["createEvent"] = (eventBuilder, params) => {
      if (metaInfo.type === "auto") metaInfo.uses.events = true;
      let eventName: string;
      if (typeof eventBuilder !== "string") {
        eventName = this.contextManager.nameFromNamespace(eventBuilder.name, eventBuilder.namespace, "event");
      } else {
        eventName = this.contextManager.nameParser(eventBuilder);
      }
      let data = params.data;
      let scope = params.scope ?? "scene";
      let overwrite: EntityEventDef | SceneEventDef | undefined;
      overwrite = scene.sceneDef.eventByName(eventName);
      const entityOverwrite = entity.entityDef.eventByName(eventName);
      if (entityOverwrite) {
        overwrite = entityOverwrite;
      }

      if (overwrite) {
        scope = overwrite.scope ?? scope;
      }
      let event: Observable<any> | undefined;
      switch (scope) {
        case "app": {
          event = app.events.get(eventName);
          if (event) return event;
          if (typeof overwrite?.data !== "undefined") {
            data = overwrite.data as typeof data;
          }
          event = this.observableFactory.build(eventName, data, "event");
          app.events.set(eventName, event);
          break;
        }
        case "thread": {
          event = app.scene.events.get(eventName);
          if (event) return event;
          if (typeof overwrite?.data !== "undefined") {
            data = overwrite.data as typeof data;
          }
          event = this.observableFactory.build(eventName, data, "event");
          app.scene.events.set(eventName, event);
          break;
        }
        case "scene": {
          event = scene.events.get(eventName);
          if (event) return event;
          if (typeof overwrite?.data !== "undefined") {
            data = overwrite.data as typeof data;
          }
          event = this.observableFactory.build(eventName, data, "event");
          scene.events.set(eventName, event);
          break;
        }
        case "entity": {
          event = entity.events.get(eventName);
          if (event) return event;
          if (typeof overwrite?.data !== "undefined") {
            data = overwrite.data as typeof data;
          }
          event = this.observableFactory.build(eventName, data, "event");
          entity.events.set(eventName, event);
          break;
        }
        default: {
          this.logger.warn("unknown scope", scope, eventName);
          throw new Error(`[ComponentFactory] unknown scope ${scope}`);
        }
      }
      event.components.add(component);
      return event;
    }
    const createSignal: ConnectionApi["createSignal"] = (signalBuilder, params) => {
      if (metaInfo.type === "auto") metaInfo.uses.signals = true;
      let signalName: string;
      if (typeof signalBuilder !== "string") {
        signalName = this.contextManager.nameFromNamespace(signalBuilder.name, signalBuilder.namespace, "signal");
      } else {
        signalName = this.contextManager.nameParser(signalBuilder);
      }
      let data = params.data;
      let scope = params.scope ?? "scene";
      let overwrite: EntitySignalDef | SceneSignalDef | undefined;
      overwrite = scene.sceneDef.signalByName(signalName);
      const entityOverwrite = entity.entityDef.signalByName(signalName);
      if (entityOverwrite) {
        overwrite = entityOverwrite;
      }

      if (overwrite) {
        scope = overwrite.scope ?? scope;
      }
      let signal: Observable<any> | undefined;
      switch (scope) {
        case "app": {
          signal = app.signals.get(signalName);
          if (signal) return signal;
          signal = this.observableFactory.build(signalName, data, "signal");
          app.signals.set(signalName, signal);
          break;
        }
        case "thread": {
          signal = app.scene.signals.get(signalName);
          if (signal) return signal;
          signal = this.observableFactory.build(signalName, data, "signal");
          app.scene.signals.set(signalName, signal);
          break;
        }
        case "scene": {
          signal = scene.signals.get(signalName);
          if (signal) return signal;
          signal = this.observableFactory.build(signalName, data, "signal");
          scene.signals.set(signalName, signal);
          break;
        }
        case "entity": {
          signal = entity.signals.get(signalName);
          if (signal) return signal;
          signal = this.observableFactory.build(signalName, data, "signal");
          entity.signals.set(signalName, signal);
          break;
        }
        default: {
          this.logger.warn("unknown scope", scope, signalName);
          throw new Error(`[ComponentFactory] unknown scope ${scope}`);
        }
      }
      signal.components.add(component);
      return signal;
    }
    const createPath: ConnectionApi["createPath"] = (params) => {
      return undefined as NewebPath;
    };
    const componentConnection: ConnectionApi = {
      inject,
      getComponent,
      createRpc,
      getResource,
      createInput,
      createEvent,
      createPath,
      createSignal
    };
    return componentConnection;
  }

}
