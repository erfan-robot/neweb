import type {
  NewebContextManager,
  NewebObject,
  RpcMethod,
  Logger,
  NewebComponentFactory,
  NewebUiComponentManagerFramework,
  ComponentSelectorMain,
  NewebScene,
  NewebEntity,
  NewebUiComponentManagerFrameworks,
} from "./../index.ts";
import { NewebUiComponentRef } from "./../index.ts";

export class NewebUiComponentFactory implements NewebObject {
  public static objectName: string = "NewebUiComponentFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebUiComponentFactory.objectName;
  }

  private _componentFactory?: NewebComponentFactory;

  set componentFactory(factory: NewebComponentFactory) { this._componentFactory = factory; }
  get componentFactory(): NewebComponentFactory {
    if (!this._componentFactory) throw new Error("Component factory has not been attached");
    return this._componentFactory;
  }
  
  public readonly uiComponentManager: Map<NewebUiComponentManagerFrameworks, NewebUiComponentManagerFramework> = new Map<NewebUiComponentManagerFrameworks, NewebUiComponentManagerFramework>();
  public readonly uiComponentManagerCustom: Map<string, NewebUiComponentManagerFramework> = new Map();
  public readonly contextManager: NewebContextManager;
  public readonly logger: Logger;
  public readonly id: number = 0;

  constructor(
    id: number,
    contextManager: NewebContextManager,
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.logger = this.contextManager.getLogger(this);
  }

  buildUiComponent(component: ComponentSelectorMain, scene: NewebScene, entity: NewebEntity): NewebUiComponentRef {
    const uiComponent = new NewebUiComponentRef(
      this.contextManager.createId(this),
      this.contextManager,
      this.componentFactory,
      this,
      scene,
      entity,
      component
    );
    return uiComponent;
  }
}
