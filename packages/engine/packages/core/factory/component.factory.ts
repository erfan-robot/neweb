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
    componentMeta.checkBuild = this.checkBuild;
    componentMeta.createSelectorString = this.selectorFromBuilder;
    return componentMeta;
  };

  public readonly newebComponentObjectFactory = (componentMeta: NewebComponentMeta) => {
    const component = new NewebComponentObject(this.contextManager.createId(this));
    this.attachMetadata(component, componentMeta);
    return component;
  }

  private attachMetadata(component: NewebComponentObject, meta: NewebComponentMeta): void {
    component.componentMeta = meta;
    component.componentConstructor = meta.componentConstructor;
    component.constructorName = typeof meta.componentConstructor === "function" ? meta.componentConstructor.name : undefined;
    if (meta.info) {
      component.name = meta.info.name;
      component.namespace = meta.info.namespace;
      component.config = meta.info.config;
      component.runtime = meta.info.runtime ?? this.contextManager.runtime;
      component.componentType = meta.info.componentType;
      component.version = meta.info.version;
      component.info = meta.info;
    }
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
  public toolFactory: NewebToolFactory | undefined;


  private contextManager: NewebContextManager;
  private logger: Logger;
  private waitingForUid: Map<NewebUid, Set<NewebComponentObject>> = new Map();
  private readyQueue = new Set<NewebComponentObject>();
  private connections: Set<NewebComponentConnection> = new Set();
  private componentUidMap: Map<NewebUid, NewebComponentObject> = new Map();
  private observableFactory: NewebObservableFactory;
  private rpcFactory: NewebRpcFactory;
  private resourceFactory: NewebResourceFactory;
  private componentDictionaryByGroup: ComponentDictionaryByGroup= new Map();

  private libraryFactory: NewebLibraryFactory;
  private uiComponentFactory: NewebUiComponentFactory;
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
      const api = await connection.load();
      if (!api) {
        this.logger.warn("component API could not be loaded", connection.path.href);
        return;
      }
      this.connections.add(connection);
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
      mainComponentMeta.componentPath = connection.path.href;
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
        componentMeta.componentPath = connection.path.href;
        componentMeta.mainComponent = mainComponentMeta;
        if (childConfig?.info) {
          componentMeta.metaInfo = childConfig.info;
        }
        if (childConfig?.groups) {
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
    this.uiComponentMap.set(componentSelector, component);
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
    meta = this.newebComponentMetaFactory(componentSelctor, componentName);
    dictionary.set(componentSelctor, meta);
    return meta;
  }

  public async createComponent(
    scene: NewebScene,
    entity: NewebEntity,
    componentDef: NewebComponentDef,
    componentMeta: NewebComponentMeta
  ): Promise<NewebComponentObject | undefined> {
    const connection = componentMeta.connection;
    const api = connection?.componentApi;
    const info = componentMeta.info;
    const componentConstructor = componentMeta.componentConstructor;
    if (!api || !info || !componentConstructor) return;

    const uid = componentDef.uid;
    let component = uid !== undefined ? this.componentUidMap.get(uid) : undefined;
    const newlyAllocated = !component;
    if (!component) {
      component = this.newebComponentObjectFactory(componentMeta);
      if (uid !== undefined) {
        component.uid = uid;
        this.componentUidMap.set(uid, component);
      }
    }

    this.attachMetadata(component, componentMeta);
    component.scene = scene;
    component.entity = entity;
    component.componentDef = componentDef;
    component.info = info;

    let connected = false;
    try {
      const componentConnection = this.createConnection(scene, entity, componentDef, component, componentMeta);
      componentConnection.lazyHooks = {
        onInit: callback => component.onInit = async () => {
          try { await callback(); } finally { component.onInit = undefined; }
        },
        onReady: callback => component.onReady = async () => {
          try { await callback(); } finally { component.onReady = undefined; }
        },
        onDestroy: callback => component.onDestroy = async () => {
          try { await callback(); } finally { component.onDestroy = undefined; }
        },
      };
      api.connect(componentConnection);
      connected = true;

      component.componentConstructor = componentConstructor;
      switch (info.componentType) {
        case "Class": {
          const componentInstance: unknown = new (componentConstructor as Class)();
          if (typeof componentInstance !== "object" || componentInstance === null) {
            throw new Error("Class component must construct an object");
          }
          for (const hookName of ["onInit", "onReady", "onDestroy"] as const) {
            const hook: unknown = Reflect.get(componentInstance, hookName);
            if (hook === undefined) continue;
            if (typeof hook !== "function") throw new Error(`Invalid component hook: ${hookName}`);
            component.lazy[hookName] = isPromiseLike(hook);
            component[hookName] = () => {
              const result: unknown = Reflect.apply(hook, componentInstance, []);
              if (isPromiseLike(result)) return result;
            };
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
      if (componentMeta.methods && componentMeta.methods.size) {
        this.rpcFactory.registerComponentMeta(componentMeta);
      }

      componentMeta.componentsById.set(component.id, component);
      if (uid !== undefined) {
        this.updateWaitingForComponent(uid);
      }
      return component;
    } catch (error) {
      this.logger.warn("building component failed", info.name, info, error);
      try {
        if (component.onDestroy) await component.onDestroy();
      } catch (cleanupError) {
        this.logger.error("failed component cleanup", cleanupError);
      }
      if (newlyAllocated && uid !== undefined && this.componentUidMap.get(uid) === component) {
        this.componentUidMap.delete(uid);
      }
      return undefined;
    } finally {
      if (connected) api.disconnect();
    }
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

  private updateWaitingForComponent(uid: string | number): void {
    for (const waiting of this.waitingForUid.get(uid) ?? []) {
      const remaining = this.waitingForUidComponentMap.get(waiting);
      if (!remaining) continue;
      remaining.delete(uid);
      if (!remaining.size) {
        this.waitingForUidComponentMap.delete(waiting);
        this.readyQueue.add(waiting);
      }
    }
    this.waitingForUid.delete(uid);
  }

  async finishReady(created: Iterable<NewebComponentObject>): Promise<void> {
    for (const component of new Set([...this.readyQueue, ...created])) {
      if (this.waitingForUidComponentMap.has(component)) continue;
      this.readyQueue.delete(component);
      if (component.ready) continue;
      await component.onReady?.();
      component.ready = true;
    }
  }

  private createConnection(
    scene: NewebScene,
    entity: NewebEntity,
    componentDef: NewebComponentDef,
    component: NewebComponentObject,
    componentMeta: NewebComponentMeta,
  ) {
    const app = this.contextManager.app;
    const info = componentMeta.info;
    if (!info) throw new Error("Component metadata has not been loaded");
    let metaInfo = componentMeta.metaInfo;
    if (!metaInfo) {
      componentMeta.metaInfo = {
        type: "auto",
        componentType: info.componentType,
        injects: {},
        uses: {}
      }
      metaInfo = componentMeta.metaInfo;
    }
    const injects = metaInfo.type === "auto" ? (metaInfo.injects ??= {}) : undefined;
    const uses = metaInfo.type === "auto" ? (metaInfo.uses ??= {}) : undefined;
    const inject = <T extends InjectTypes>(type: T): InjectResult<T> => {
      if (injects) injects[type] = true;
      switch (type) {
        case "app": {
          return app as InjectResult<T>;
        }
        case "logger": {
          const logger = this.contextManager.getLogger(componentMeta);
          return logger as InjectResult<T>;
        }
        case "tool": {
          if (!this.toolFactory) throw new Error("Tool factory has not been attached");
          return this.toolFactory.buildTool(info, scene) as InjectResult<T>;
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
      if (uses) uses.getComponent = true;
      switch (componentBuilder.by) {
        case "uid": {
          let target = this.componentUidMap.get(componentBuilder.uid);
          if (!target) {
            target = this.newebComponentObjectFactoryFromUid(componentBuilder.uid);
            this.componentUidMap.set(componentBuilder.uid, target);
          }
          if (!target.componentConstructor) {
            let waiters = this.waitingForUid.get(componentBuilder.uid);
            if (!waiters) {
              waiters = new Set();
              this.waitingForUid.set(componentBuilder.uid, waiters);
            }
            waiters.add(component);
            let remaining = this.waitingForUidComponentMap.get(component);
            if (!remaining) {
              remaining = new Set();
              this.waitingForUidComponentMap.set(component, remaining);
            }
            remaining.add(componentBuilder.uid);
          }
          return target as FindComponentReturnType<T>;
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
      if (uses) uses.getResource = true;
      const resource = this.resourceFactory.getResource(scene, entity, resourceDefConfig);
      if (!resource) throw new Error(`Resource not configured: ${resourceDefConfig.name}`);
      return resource;
    };
    const createInput: ConnectionApi["createInput"] = (inputBuilder, params) => {
      if (uses) uses.inputs = true;
      let inputName: string;
      if (typeof inputBuilder !== "string") {
        inputName = this.contextManager.nameFromNamespace(inputBuilder.name, inputBuilder.namespace, "input");
      } else {
        inputName = this.contextManager.nameParser(inputBuilder);
      }
      let data = params?.data;
      let scope = params?.scope ?? "scene";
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
      if (uses) uses.events = true;
      let eventName: string;
      if (typeof eventBuilder !== "string") {
        eventName = this.contextManager.nameFromNamespace(eventBuilder.name, eventBuilder.namespace, "event");
      } else {
        eventName = this.contextManager.nameParser(eventBuilder);
      }
      let data = params?.data;
      let scope = params?.scope ?? "scene";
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
      if (uses) uses.signals = true;
      let signalName: string;
      if (typeof signalBuilder !== "string") {
        signalName = this.contextManager.nameFromNamespace(signalBuilder.name, signalBuilder.namespace, "signal");
      } else {
        signalName = this.contextManager.nameParser(signalBuilder);
      }
      let data = params?.data;
      let scope = params?.scope ?? "scene";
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
      return this.contextManager.createPath(params);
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
