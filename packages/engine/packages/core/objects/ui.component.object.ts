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
  private _ref?: UiComponentRef;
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
    this.name = selector;
    this.componentFactory = componentFactory;
    this.uiComponentFactory = uiComponentFactory;
    this.scene = scene;
    this.entity = entity;
    this.logger = contextManager.getLogger(this);
  }

  private getManager(): NewebUiComponentManagerFramework | undefined {
    if (this.framework === "custom") {
      return this.frameworkName === undefined ? undefined : this.uiComponentFactory.uiComponentManagerCustom.get(this.frameworkName);
    }
    return this.uiComponentFactory.uiComponentManager.get(this.framework);
  }

  addChild(component: ComponentSelectorString, uid?: UiComponentUid, rerender?: boolean): void {
    const childManager = this.componentFactory.uiComponentMap.get(component);
    if (!childManager) {
      this.logger.debug(`component ${component} is not registered`);
      return;
    }
    this.childSelectors ??= new Map();
    if (this.childSelectors.has(component)) {
      this.logger.debug(`Child component ${component} is already added`);
      return;
    }
    if (uid !== undefined && this.childrenRefsUidMap?.has(uid)) {
      this.logger.warn(`Duplicate UI child UID: ${uid}`);
      return;
    }
    const props: NewebUiComponentProps = { uid, context: this };
    const created = childManager.create(props);
    const ref = uid === undefined ? created : { ...created, uid };
    this.childSelectors.set(component, childManager.createFn);
    this.addChildrenRef(ref, rerender);
  }

  addChildren(components: { component: ComponentSelectorString, uid?: UiComponentUid }[], rerender?: boolean): void {
    for (const component of components) this.addChild(component.component, component.uid);
    if (rerender && this._ref) void this.render(this._ref);
  }

  addChildrenRefs(children: UiComponentRef[], rerender?: boolean): void {
    for (const child of children) this.addChildrenRef(child);
    if (rerender && this._ref) void this.render(this._ref);
  }

  addChildrenRef(child: UiComponentRef, rerender?: boolean): void {
    this.childrenRefs ??= [];
    this.childrenRefsHelper ??= [];
    if (child.uid !== undefined) {
      this.childrenRefsUidMap ??= new Map();
      if (this.childrenRefsUidMap.has(child.uid)) {
        this.logger.warn(`Duplicate UI child UID: ${child.uid}`);
        return;
      }
      this.childrenRefsUidMap.set(child.uid, child);
    }
    this.childrenRefs.push(child);
    this.childrenRefsHelper.push(child.ref);
    if (rerender && this._ref) void this.render(this._ref);
  }

  async render<T>(component: UiComponentRef<T>): Promise<UiComponentRef<T> | undefined> {
    const manager = this.getManager();
    if (!manager) {
      this.logger.debug(`UI component manager for ${this.framework} ${this.frameworkName} is Missing`);
      return;
    }
    const props = { ...this.lastProps, children: this.childrenRefsHelper };
    this._ref = manager.render(component, props);
    await manager.onUpdate?.(this, props, this._ref);
    return this._ref as UiComponentRef<T>;
  }

  async build<T>(config: { props?: NewebUiComponentProps, overwriteContext: boolean, rerender?: boolean }): Promise<UiComponentRef<T> | undefined> {
    try {
      const manager = this.getManager();
      if (!manager) {
        this.logger.debug(`UI component manager for ${this.framework} ${this.frameworkName} is Missing`);
        return;
      }
      const props: NewebUiComponentProps = { ...(config.props ?? this.lastProps ?? {}), children: this.childrenRefsHelper };
      if (config.overwriteContext) props.context = this;
      this.lastProps = props;
      if (!this._ref) {
        const registered = this.componentFactory.uiComponentMap.get(this.selector);
        if (!registered) {
          this.logger.debug(`UI component ${this.selector} is not registered`);
          return;
        }
        this._ref = manager.create(registered.createFn, props);
        await manager.onMount?.(this, props, this._ref);
      } else if (config.rerender) {
        await this.render(this._ref);
      }
      return this._ref as UiComponentRef<T>;
    } catch (e) {
      this.logger.error("Error building UI component", e);
      return;
    }
  }

  async destroy(): Promise<boolean> {
    if (!this._ref && !this.childrenRefs?.length) return true;
    try {
      const manager = this.getManager();
      if (!manager) {
        this.logger.debug(`UI component manager for ${this.framework} ${this.frameworkName} is Missing`);
        return false;
      }
      for (const child of this.childrenRefs ?? []) await manager.onUnmount?.(this, child);
      if (this._ref) await manager.onUnmount?.(this, this._ref);
      this._ref = undefined;
      this.childrenRefs = undefined;
      this.childrenRefsHelper = undefined;
      this.childrenRefsUidMap = undefined;
      this.childSelectors = undefined;
      return true;
    } catch (e) {
      this.logger.error("destroying UI component failed", e);
      return false;
    }
  }

  ref<T>(): T | undefined {
    return this._ref ? this._ref.ref as T : undefined;
  }
}