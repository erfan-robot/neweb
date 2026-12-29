import type {
  NewebContextManager,
  NewebObject,
  Logger,
  ComponentSelectorMain,
  NewebUiComponentProps,
  SerializedComponent,
  NewebUiComponentFunction,
  NewebComponentFactory,
  NewebUiComponentFactory,
  NewebScene,
  NewebEntity,
  UiComponentRef,
  UiComponentFrameworks,
  NewebUiComponentManagerFramework,
  UiComponentUid,
  ComponentSelectorString
} from "./../index.d.ts";

export class NewebUiComponentRef implements NewebObject, Exclude<SerializedComponent, "children"> {
  public static objectName: string = "NewebUiComponentRef";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebUiComponentRef.objectName;
  }

  get serialized(): SerializedComponent {
    return {
      name: this.selector,
      selector: this.selector,
    };
  }

  public name: string;
  public childSelectors: Map<ComponentSelectorString, NewebUiComponentFunction> | undefined;
  public childrenRefsUidMap: Map<UiComponentRef["uid"], UiComponentRef> | undefined;
  public childrenRefs: UiComponentRef[] | undefined;
  public childrenRefsHelper: UiComponentRef["ref"][] | undefined;
  public framework: UiComponentFrameworks | "default" = "default";
  public frameworkName: string | undefined;
  public lastProps: NewebUiComponentProps | undefined;

  public readonly selector: ComponentSelectorMain;
  public readonly id: number = 0;
  public readonly scene: NewebScene;
  public readonly entity: NewebEntity;

  private logger: Logger;
  private _ref: UiComponentRef;
  private readonly componentFactory: NewebComponentFactory;
  private readonly uiComponentFactory: NewebUiComponentFactory;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    componentFactory: NewebComponentFactory,
    uiComponentFactory: NewebUiComponentFactory,
    scene: NewebScene,
    entity: NewebEntity,
    selector: ComponentSelectorMain,
  ) {
    this.id = id;
    this.selector = selector;
    this.componentFactory = componentFactory;
    this.uiComponentFactory = uiComponentFactory;
    this.scene = scene;
    this.entity = entity;
    this.logger = contextManager.getLogger(this);
  }

  addChild(component: ComponentSelectorString, uid?: UiComponentUid, rerender?: boolean): void {
    const childComponentFunction = this.componentFactory.getDictionary("ui").get(component) as unknown as NewebUiComponentFunction;
    if (!childComponentFunction) {
      this.logger.debug(`component ${component} is not registered`);
      return;
    }
    if (!this.childSelectors) {
      this.childSelectors = new Map();
    }
    if (this.childSelectors.has(component)) {
      this.logger.debug(`Child component ${component} is already added`);
      return;
    }
    let ref: UiComponentRef | undefined;
    if (uid) {
      ref = { uid, ref: undefined, update: () => { /* update logic */ } };
      if (!this.childrenRefsUidMap) {
        this.childrenRefsUidMap = new Map();
      }
      this.childrenRefsUidMap.set(uid, ref);
    }
    this.childSelectors.set(component, childComponentFunction);
    this.addChildrenRef(ref);
    if (rerender) {
      this.render(this._ref);
    }
  }

  addChildren(components: { component: ComponentSelectorString, uid?: UiComponentUid }[], rerender?: boolean): void {
    for (const component of components) {
      this.addChild(component.component, component.uid);
    }
    if (rerender) {
      this.render(this._ref);
    }
  }

  addChildrenRefs(children: UiComponentRef[], rerender?: boolean): void {
    if (!this.childrenRefs) {
      this.childrenRefs = [];
      this.childrenRefsHelper = [];
    }
    for (const child of children) {
      this.addChildrenRef(child);
    }
    if (rerender) {
      this.render(this._ref);
    }
  }

  addChildrenRef(child: UiComponentRef, rerender?: boolean): void {
    if (!this.childrenRefs) {
      this.childrenRefs = [];
      this.childrenRefsHelper = [];
      if (child.uid) {
        if (!this.childrenRefsUidMap) {
          this.childrenRefsUidMap = new Map();
        }
        this.childrenRefsUidMap.set(child.uid, child);
      }
    }
    this.childrenRefs.push(child);
    if (rerender) {
      this.render(this._ref);
    }
  }

  async render<T>(component: UiComponentRef<T>): Promise<UiComponentRef<T> | undefined> {
    let manager: NewebUiComponentManagerFramework | undefined;
    if (this.framework === "custom") {
      if (!this.uiComponentFactory.uiComponentManagerCustom) {
        this.logger.debug("UI component manager for custom is Missing");
        return;
      }
      manager = this.uiComponentFactory.uiComponentManagerCustom.get(this.frameworkName);
    } else {
      manager = this.uiComponentFactory.uiComponentManager.get(this.framework);
    }
    if (!manager) {
      this.logger.debug(`UI component manager for ${this.framework} ${this.frameworkName} is Missing`);
      return;
    }
    let props = this.lastProps;
    if (!this.childrenRefs) {
      this._ref = manager.render(component, props);
      return this._ref as UiComponentRef<T>;
    }
    if (this.childrenRefs.length != this.childrenRefsHelper.length) {
      /* this._ref = manager.create({
        component: this,
        current: this._ref,
        props,
        rerender: true,
        children: this.childrenRefsHelper,
        uiChildren: this.childrenRefs,
        createChildren: {
          type: "onlyUndefined"
        }
      }); */
      return this._ref as UiComponentRef<T>;
    }
    this._ref = manager.render(component, props);
    return this._ref as UiComponentRef<T>;
  }

  async build<T>(config: { props?: NewebUiComponentProps, overwriteContext: boolean, rerender?: boolean }): Promise<UiComponentRef<T> | undefined> {
    try {
      if (!this.uiComponentFactory.uiComponentManager) {
        this.logger.debug("UI component manager is Missing");
        return;
      }
      let manager: NewebUiComponentManagerFramework | undefined;
      if (this.framework === "custom") {
        if (!this.uiComponentFactory.uiComponentManagerCustom) {
          this.logger.debug("UI component manager for custom is Missing");
          return;
        }
        manager = this.uiComponentFactory.uiComponentManagerCustom.get(this.frameworkName);
      } else {
        manager = this.uiComponentFactory.uiComponentManager.get(this.framework);
      }
      if (!manager) {
        this.logger.debug(`UI component manager for ${this.framework} ${this.frameworkName} is Missing`);
        return;
      }
      const props = config.props || this.lastProps || {};
      if (config.overwriteContext) {
        props.context = this;
      }
      if (config.rerender) {
        this.lastProps = props;
        this._ref = await this.render(this._ref);
      }
    } catch (e) {
      this.logger.error("Error building UI component", e);
      return;
    }
  }

  async destroy(): Promise<boolean> {
    if (!this._ref) return true;
    try {
      if (!this.uiComponentFactory.uiComponentManager) {
        this.logger.debug("UI component manager is Missing");
        return false;
      }
      let manager: NewebUiComponentManagerFramework | undefined;
      if (this.framework === "custom") {
        if (!this.uiComponentFactory.uiComponentManagerCustom) {
          this.logger.debug("UI component manager is Missing");
          return false;
        }
        manager = this.uiComponentFactory.uiComponentManagerCustom.get(this.frameworkName);
      } else {
        manager = this.uiComponentFactory.uiComponentManager.get(this.framework);
      }
      if (!manager) {
        this.logger.debug(`UI component manager for ${this.framework} ${this.frameworkName} is Missing`);
        return false;
      }
      if (this.childrenRefs) {
        for (const child of this.childrenRefs) {
          const result = manager.onUnmount(this, child);
          if (result) await result;
        }
      }
      const result = manager.onUnmount(this, this._ref);
      if (result) await result;
    } catch (e) {
      this.logger.error("destroying UI component failed", e);
      return false;
    }
  }

  ref<T>(): T | undefined {
    return this._ref ? this._ref.ref as T : undefined;
  }
}