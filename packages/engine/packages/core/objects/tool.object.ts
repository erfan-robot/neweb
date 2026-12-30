import type {
  NewebContextManager,
  NewebToolFactory,
  NewebPathFactory,
  NewebObject,
  NewebResourceFactory,
  NewebSceneFactory,
  NewebWorkerFactory,
  NewebScene,
  NewebApp,
  NewebRpcFactory,
  NewebRrpc,
  CreateRpcMethodBuilder,
  CreateRpcCallConfig,
  NewebComponentFactory,
  SerializedComponentInfo,
  NewbeToolInterface,
  ToolContextSelectedItem,
  NewebObservableFactory,
  Observable,
  ToolContextUpdateEvent,
  Area,
  AreaName,
  ToolTabItem,
  Logger,
  AreaTypes,
  ToolContextProps,
  NewebUiComponentFactory,
  ComponentType,
  ComponentSelectorString,
  ComponentDictionaryByType,
  NewebLibraryFactory,
  SerializedMethod,
  UUIDDef,
  NewebMetaInputMetaType,
} from "./../index.d.ts";

export interface DebuggerOptions {
  scene?: string;
  thread?: string;
  host?: "host" | "client";
}

export class NewebTool implements NewebObject {
  public static objectName: string = "NewebTool";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebTool.objectName;
  }

  get config() {
    return this.contextManager.config;
  }

  get hostMethods() {
    return this.rpcFactory.hostMethods;
  }

  get localMethods() {
    return this.rpcFactory.localMethodMap;
  }

  get remoteMethods() {
    return this.rpcFactory.remoteMethods;
  }

  get appResources() {
    return this.app.resources;
  }

  get threadResources() {
    return this.app.scene.resources;
  }

  get communication() {
    return this.contextManager.communication;
  }

  get uiComponentManager() {
    return this.uiComponentFactory.uiComponentManager;
  }

  get uiComponentManagerCustom() {
    return this.uiComponentFactory.uiComponentManagerCustom;
  }

  get componentDictionaryByType() {
    return this.componentFactory.componentDictionaryByType as ComponentDictionaryByType<ComponentType>;
  }

  /** Return registered selectors without mixing UI managers into component metadata. */
  getComponentSelectors(type: ComponentType): ComponentSelectorString[] {
    const selectors = new Set(this.componentDictionaryByType.get(type)?.keys() ?? []);
    if (type === "ui") {
      for (const selector of this.componentFactory.uiComponentMap.keys()) {
        selectors.add(selector);
      }
    }
    return [...selectors];
  }

  get logger() {
    return this._logger;
  }

  get focusedItem(): ToolContextSelectedItem | null {
    return this._focusedItem;
  }

  get engineId(): UUIDDef {
    return this.communication.engineId;
  }

  set focusedItem(item: ToolContextSelectedItem | null) {
    this._focusedItem = item;
    this._logger.log("Focused item changed:", item);
    this.toolContextUpdate.emit({
      event: "focusUpdate",
      context: this,
      params: item
    });
  }

  /* public settings: Map<Tool, ToolSetting> = new Map(); */
  public areas: Map<AreaName, Area> = new Map();
  public defaultAreas: Map<AreaTypes, Area> = new Map();
  public defaultAreasHelper: Record<AreaTypes, Area>;
  public zodSchemaFromMeta?: (meta: NewebMetaInputMetaType) => unknown;

  public readonly debug = () => {
    // deno-lint-ignore no-debugger
    debugger;
  }

  public readonly toolsTabsMap: Map<number, ToolTabItem> = new Map();
  public readonly toolsIdMap: Map<number, NewbeToolInterface> = new Map();
  public readonly toolsTypeMap: Map<AreaTypes, Set<NewbeToolInterface>> = new Map();
  public readonly tools: Map<string, NewbeToolInterface> = new Map();
  public readonly toolsList: NewbeToolInterface[] = [];
  public readonly contextManager: NewebContextManager;
  public readonly toolFactory: NewebToolFactory;
  public readonly pathFactory: NewebPathFactory;
  public readonly eventDispatcherFactory: NewebWorkerFactory;
  public readonly sceneFactory: NewebSceneFactory;
  public readonly resourceFactory: NewebResourceFactory;
  public readonly componentFactory: NewebComponentFactory;
  public readonly rpcFactory: NewebRpcFactory;
  public readonly observableFactory: NewebObservableFactory;
  public readonly libraryFactory: NewebLibraryFactory;
  public readonly uiComponentFactory: NewebUiComponentFactory;
  public readonly toolContextUpdate: Observable<ToolContextUpdateEvent>;
  public readonly app: NewebApp;
  public readonly id: number = 0;

  private _focusedItem: ToolContextSelectedItem | null = null;
  private readonly scene: NewebScene;
  private readonly component: SerializedComponentInfo;
  private readonly _logger: Logger;
  private rpc: NewebRrpc | undefined;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    observableFactory: NewebObservableFactory,
    toolFactory: NewebToolFactory,
    libraryFactory: NewebLibraryFactory,
    pathFactory: NewebPathFactory,
    eventDispatcherFactory: NewebWorkerFactory,
    sceneFactory: NewebSceneFactory,
    resourceFactory: NewebResourceFactory,
    rpcFactory: NewebRpcFactory,
    componentFactory: NewebComponentFactory,
    uiComponentFactory: NewebUiComponentFactory,
    scene: NewebScene,
    component: SerializedComponentInfo,
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.observableFactory = observableFactory;
    this.toolFactory = toolFactory;
    this.pathFactory = pathFactory;
    this.libraryFactory = libraryFactory;
    this.eventDispatcherFactory = eventDispatcherFactory;
    this.componentFactory = componentFactory;
    this.sceneFactory = sceneFactory;
    this.resourceFactory = resourceFactory;
    this.uiComponentFactory = uiComponentFactory;
    this.rpcFactory = rpcFactory;
    this.app = this.contextManager.app;
    this.scene = scene;
    this.component = component;
    this._logger = this.contextManager.getLogger(this);
    this.toolContextUpdate = this.observableFactory.build<ToolContextUpdateEvent>("toolContext", {
      event: "init",
      context: this
    }, "unknown");
    this.defaultAreasHelper = this.createDefaultAreas();
  }

  debugger(options: DebuggerOptions) {
    if (options) {
      const { scene, thread, host } = options;
      let checks = true
      if (scene && this.scene.name !== scene) {
        checks = false;
      }
      if (thread && this.communication.threadName !== thread) {
        checks = false;
      }
      if (host) {
        if (host === "host" && !this.communication.serverClientCommunication.isHost) {
          checks = false;
        }
        if (host === "client" && this.communication.serverClientCommunication.isHost) {
          checks = false;
        }
      }
      if (checks) {
        return { debug: this.debug };
      }
    }
    return { debug: this.debug };
  }

  getMethod(name: string) {
    return this.toolFactory.rpcMethods.get(name);
  }

  async call(method: CreateRpcMethodBuilder, params?: unknown, config?: CreateRpcCallConfig) {
    if (!this.rpc) {
      this.rpc = this.rpcFactory.build(method);
    }
    const target = this.rpcFactory.getMethod(this.rpc.methodFromBuilder(method), config);
    return target?.call(params);
  }

  async callMethod(serializedMethod: SerializedMethod, engineId: UUIDDef, params?: unknown) {
    if (this.communication.engineId === engineId) {
      const method = this.rpcFactory.localMethodMap.get(`${engineId}##${serializedMethod.selector}`);
      if (method) {
        return this.call({ method: serializedMethod.name, component: method.component }, params, { local: true });
      }
    } else {
      const remoteEngine = this.rpcFactory.remoteMethods[`${engineId}`];
      if (remoteEngine) {
        const method = remoteEngine[`${serializedMethod.selector}`];
        if (method) {
          return this.call({ method: serializedMethod.name, component: method.component }, params, { engineId });
        }
      }
    }
    return undefined;
  }


  setActiveTab(tabId: number, areaKey: AreaName): void {
    const area = this.areas.get(areaKey);
    const tab = area?.tabs.find(t => t.id === tabId);
    if (!area || !tab) {
      this._logger.warn(`Area or tab not found: ${areaKey}/${tabId}`);
      return;
    }
    this._logger.log(`setActiveTab: area ${area.name} tab ${tab.name} current Tool: ${area.activeTool?.id}`, area);
    if (tab.tool.id === area.activeTab?.tool.id) return;
    return this.updateAreaTool(area, tab.id, {
      visible: {
        area
      }
    });
  }

  addTool(tool: NewbeToolInterface) {
    this._logger.log(`Adding tool: ${tool.name}`, tool);
    this.componentFactory.registerUiComponent({
      name: tool.name,
      namespace: tool.namespace
    }, {
      createFn: props => tool.manager.createFn({ ...props }),
      create: props => tool.manager.create({ ...props }),
      update: props => tool.manager.update({ ...props }),
    });
    const id = this.contextManager.generateRandomId("number");
    const toolTab: ToolTabItem = {
      id,
      tool: {
        id: tool.id,
        ref: null,
        manager: tool.manager,
      },
      label: tool.name,
      name: tool.name,
      areas: tool.areas ?? ["general"],
      icon: tool.icon,
      key: `${tool.name}-${id}`,
      description: tool.description,
      namespace: tool.namespace,
    };
    const areas = tool.areas ?? ["general"];
    let changedAreas: Set<AreaTypes> = new Set();
    let firstEmptyArea: Area | undefined;
    for (const area of areas) {
      for (const knownAreas of this.areas.values()) {
        if (area === knownAreas.type) {
          let typeSet = this.toolsTypeMap.get(area);
          if (!typeSet) {
            typeSet = new Set();
            this.toolsTypeMap.set(knownAreas.type, typeSet);
          }
          typeSet.add(tool);
          changedAreas.add(knownAreas.type);
          if (knownAreas.tabs.length === 0 && !firstEmptyArea) {
            firstEmptyArea = knownAreas;
          }
        }
      }
    }
    this.toolsTabsMap.set(toolTab.id, toolTab);
    this.toolsIdMap.set(tool.id, tool);
    this.toolsList.push(tool);
    this.toolContextUpdate.emit({
      event: "toolUpdate",
      context: this,
      params: {
        changedAreas: Array.from(changedAreas)
      }
    });
    if (firstEmptyArea) {
      this.addToolInArea(firstEmptyArea.key, tool.id, `${tool.icon} ${tool.name}`);
    }
  }

  addToolInArea(areaKey: AreaName, toolId: number, label?: unknown) {
    const tool = this.toolsIdMap.get(toolId);
    if (!tool) {
      this._logger.warn(`Tool not found: ${toolId}`);
      return;
    }
    const area = this.areas.get(areaKey);
    if (!area) {
      this._logger.warn(`Area not found: ${areaKey}`);
      return;
    }
    this._logger.log(`Adding tool in area: ${area.name} tool: ${tool.name}`, area, tool);
    const foundedTab = area.tabs.find(t => t.tool.id === tool.id);
    if (foundedTab) {
      this.setActiveTab(foundedTab.id, area.key);
      return;
    }
    if (area.activeTab && area.activeTool) {
      area.activeTool.manager.update({ ...area.activeToolProps, visible: false });
    }
    const id = this.contextManager.generateRandomId("number");
    const tab: ToolTabItem = {
      id,
      tool: {
        id: tool.id,
        ref: tool.manager.create({visible: {
          area
        }}),
        manager: tool.manager
      },
      label,
      key: `${area.key as string}-${id}`,
      name: tool.name,
      areas: tool.areas,
      area,
      icon: tool.icon,
      namespace: tool.namespace,
      description: tool.description,
    };
    this.toolsTabsMap.set(tab.id, tab);
    area.activeToolProps = {
      visible: {
        area
      }
    };
    area.activeTab = tab;
    area.tabs = [...area.tabs, tab];
    area.activeTool = tab.tool;
    this.toolContextUpdate.emit({
      event: "areaUpdate",
      context: this,
      params: {
        area
      }
    });
  }

  private unsetArea(area: Area): void {
    if (area.activeTab) area.activeTab.tool.ref = null;
    area.activeTool = null;
    area.activeToolProps = null;
    area.activeTab = null;
    this.toolContextUpdate.emit({
      event: "areaUpdate",
      context: this,
      params: {
        area
      }
    });
  }

  private updateAreaTool(area: Area, tabId: number, props?: ToolContextProps): void {
    if (!area) return;
    const tab = area.tabs.find(t => t.id === tabId);
    if (!tab) {
      this._logger.warn(`Tab not found: ${tabId}`);
      return;
    }
    const tool = tab.tool;
    const oldTool = area.activeTool;
    const oldTab = area.activeTab;
    if (!tool) {
      if (oldTool && oldTab?.tool) {
        oldTool.manager.update({ ...area.activeToolProps, visible: false });
      }
      this._logger.log(`unset area: ${area.name}`, area);
      return this.unsetArea(area);
    }
    if (oldTool) {
      if (oldTool.id === tool.id) {
        const nextProps = props ?? { visible: { area } };
        oldTool.manager.update(nextProps);
        area.activeToolProps = nextProps;
        this._logger.log(`update current tool area: ${area.name} tool: ${area.activeTool?.id}`, area, tool);
        return this.toolContextUpdate.emit({
          event: "areaUpdate",
          context: this,
          params: {
            area
          }
        });
      } else if (oldTab?.tool) {
        this._logger.log(`visible of old tool in area: ${area.name} tool: ${oldTool.id}`, area, oldTool);
        oldTab.tool.manager.update({ ...area.activeToolProps, visible: false });
      }
    }

    area.activeToolProps = props ?? {
      visible: {
        area
      }
    };
    area.activeTool = tool;
    area.activeTab = tab;
    if (tab.tool) {
      if (props) {
        tab.tool.manager.update(props);
      } else {
        tab.tool.manager.update({
          visible: {
            area
          }
        });
      }
    }
    this._logger.log(`new tool in area: ${area.name} tool: ${area.activeTool?.id}`, area, tool);
    this.toolContextUpdate.emit({
      event: "areaUpdate",
      context: this,
      params: {
        area
      }
    });
  }

  private updateActiveTool(area: Area, tabId?: number): void {
    if (!area) return;
    if (typeof tabId === "number") {
      const tab = this.toolsTabsMap.get(tabId);
      if (!tab) return;
      return this.setActiveTab(tab.id, area.key);
    }
    if (area.activeTool) area.activeTool.manager.update({ ...area.activeToolProps, visible: false });
    area.activeTool = null;
    area.activeToolProps = null;
    area.activeTab = null;
    this.toolContextUpdate.emit({
      event: "areaUpdate",
      context: this,
      params: {
        area
      }
    });
  }

  private moveTab(from: Area, to: Area): void {
    const fromArea = this.areas.get(from.key);
    const toArea = this.areas.get(to.key);
    const tool = fromArea?.activeTool;

    if (!tool || !toArea) {
      this._logger.warn(`Tool or target area not found`);
      return;
    }
    // Entferne das Tool aus der alten Area
    fromArea.activeTool = null;

    // Setze das neue Tool in die Ziel-Area
    toArea.activeTool = tool;

    this.toolContextUpdate.emit({
      event: "areaUpdate",
      context: this,
      params: {
        area: toArea
      }
    });
  }

  private createDefaultAreas() {
    let areaId = Date.now();

    // Area (left)
    const generalArea: Area = {
      id: areaId,
      name: "General",
      key: `general-${areaId}`,
      type: "general",
      activeTool: null,
      activeToolProps: null,
      activeTab: null,
      tabs: [],
    };

    areaId++;
    // Area (middle above)
    const mainArea: Area = {
      id: areaId,
      name: "Stage",
      key: `main-${areaId}`,
      type: "main",
      activeTool: null,
      activeToolProps: null,
      activeTab: null,
      tabs: [],
    };

    areaId++;
    // Area (middle bottom)
    const mainDetailArea: Area = {
      id: areaId,
      name: "Stage Detail",
      key: `mainDetail-${areaId}`,
      type: "mainDetail",
      activeTool: null,
      activeToolProps: null,
      activeTab: null,
      tabs: [],
    };

    areaId++;
    // Area (right)
    const selectArea: Area = {
      id: areaId,
      name: "Detail for Selected Item",
      key: `select-${areaId}`,
      type: "select",
      activeTool: null,
      activeToolProps: null,
      activeTab: null,
      tabs: [],
    };

    this.areas.set(generalArea.key, generalArea);
    this.areas.set(mainArea.key, mainArea);
    this.areas.set(mainDetailArea.key, mainDetailArea);
    this.areas.set(selectArea.key, selectArea);
    this.defaultAreas.set(generalArea.type, generalArea);
    this.defaultAreas.set(mainArea.type, mainArea);
    this.defaultAreas.set(mainDetailArea.type, mainDetailArea);
    this.defaultAreas.set(selectArea.type, selectArea);
    return {
      "general": generalArea,
      "main": mainArea,
      "mainDetail": mainDetailArea,
      "select": selectArea,
    };
  }
}
