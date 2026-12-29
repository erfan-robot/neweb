import type {
  NewebContextManager,
  NewebScene,
  MethodObject,
  NewebRpcFactory,
  NewebObject,
  RpcMethod,
  Logger,
  NewebWorkerFactory,
  NewebPathFactory,
  NewebSceneFactory,
  NewebResourceFactory,
  NewebComponentFactory,
  SerializedComponentInfo,
  NewebObservableFactory,
  NewebUiComponentFactory,
  NewebLibraryFactory,
} from "./../index.ts";
import { NewebTool } from "./../index.ts";

export class NewebToolFactory implements NewebObject {
  public static objectName: string = "NewebToolFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebToolFactory.objectName;
  }

  get rpcMethods(): Map<string, MethodObject> {
    return this.rpcFactory.localMethodMap;
  }

  get components() {
    return this.componentFactory.componentDictionaryByType;
  }

  public readonly methods: Map<string, RpcMethod> = new Map();
  public readonly contextManager: NewebContextManager;
  public readonly observableFactory: NewebObservableFactory;
  public readonly pathFactory: NewebPathFactory;
  public readonly eventDispatcherFactory: NewebWorkerFactory;
  public readonly sceneFactory: NewebSceneFactory;
  public readonly componentFactory: NewebComponentFactory;
  public readonly resourceFactory: NewebResourceFactory;
  public readonly uiComponentFactory: NewebUiComponentFactory;
  public readonly libraryFactory: NewebLibraryFactory;
  public readonly logger: Logger;
  public readonly rpcFactory: NewebRpcFactory;
  public readonly id: number = 0;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    observableFactory: NewebObservableFactory,
    pathFactory: NewebPathFactory,
    eventDispatcherFactory: NewebWorkerFactory,
    sceneFactory: NewebSceneFactory,
    resourceFactory: NewebResourceFactory,
    rpcFactory: NewebRpcFactory,
    libraryFactory: NewebLibraryFactory,
    componentFactory: NewebComponentFactory,
    uiComponentFactory: NewebUiComponentFactory
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.observableFactory = observableFactory;
    this.logger = this.contextManager.getLogger(this);
    this.pathFactory = pathFactory;
    this.eventDispatcherFactory = eventDispatcherFactory;
    this.sceneFactory = sceneFactory;
    this.libraryFactory = libraryFactory;
    this.componentFactory = componentFactory;
    this.resourceFactory = resourceFactory;
    this.rpcFactory = rpcFactory;
    this.uiComponentFactory = uiComponentFactory;
  }

  buildTool(component: SerializedComponentInfo, scene: NewebScene): NewebTool {
    const isToolComponent = component.config?.tools?.isToolComponent;
    if (!isToolComponent) {
      const name = this.contextManager.nameFromNamespace(component.name, component.namespace, "component");
      this.logger.warn(`@[${name}] tool can be disabled in production mode please marke component as a tool`, component.url);
    }
    const tool = new NewebTool(
      this.contextManager.createId(this),
      this.contextManager,
      this.observableFactory,
      this,
      this.libraryFactory,
      this.pathFactory,
      this.eventDispatcherFactory,
      this.sceneFactory,
      this.resourceFactory,
      this.rpcFactory,
      this.componentFactory,
      this.uiComponentFactory,
      scene,
      component
    );
    return tool;
  }
}
