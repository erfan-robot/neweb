import type {
  NewebContextManager,
  Logger,
  NewebObservableFactory,
  NewebResourceDefFactory,
  NewebObject,
  ResourceApi,
  ResourceData,
  ResourceConfiguration,
  NewebScene,
  NewebEntity,
  NewebApp,
  ResourceDataDefInline,
  ResourceExtensions
} from "../index.ts";
import { NewebResource } from "../index.ts";

export class NewebResourceFactory implements NewebObject {
  public static objectName: string = "NewebResourceFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebResourceFactory.objectName;
  }

  public readonly id: number = 0;

  private logger: Logger;

  private contextManager: NewebContextManager;
  private observableFactory: NewebObservableFactory;
  private ResourceDefFactory: NewebResourceDefFactory;
  private resourceUrlsNotLoaded = new Set<string>();
  private resourcesDefinitions = new Map<string, ResourceConfiguration>();
  private resourceExtensions = new Map<ResourceExtensions, ResourceConfiguration>();
  private knownUrls = new Set<string>();

  constructor(
    id: number,
    contextManager: NewebContextManager,
    observableFactory: NewebObservableFactory,
    ResourceDefFactory: NewebResourceDefFactory,
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.observableFactory = observableFactory;
    this.ResourceDefFactory = ResourceDefFactory;
    this.logger = contextManager.getLogger(this);
  }

  add(scene: NewebScene, def: ResourceDataDefInline) {
    let name = this.contextManager.nameFromNamespace(def.name, def.namespace, "resource");
    if (!name) {
      this.logger.warn(
        "resource definition without name not allowed",
        def,
      );
      throw new Error(
        "[ResourceFactory] resource definition without name not allowed",
      );
    }
    const scope = def.scope ?? "scene";
    let resource: NewebResource | undefined;
    switch (scope) {
      case "scene":
        resource = scene.resources.get(name);
        break;
      case "thread":
        resource = this.contextManager.app.scene.resources.get(name);
        break;
      case "app":
        resource = this.contextManager.app.resources.get(name);
        break;
      default:
        this.logger.warn("Unknown resource scope", scope, def);
        throw new Error("[ResourceFactory] Unknown resource scope");
    }
    if (resource) {
      resource.add(def);
      return resource;
    }

    const observable = this.observableFactory.build<unknown>(
      name,
      def.data,
      "resource",
    );
    resource = new NewebResource(
      this.contextManager.createId(this),
      this.contextManager,
      this.ResourceDefFactory,
      observable,
      undefined,
      `${scope}:${scope==="scene"?scene.name:scope==="thread"?this.contextManager.threadName:"app"}:${name}`,
    );
    resource.add(def);
    switch (scope) {
      case "scene":
        scene.resources.set(name, resource);
        break;
      case "thread":
        this.contextManager.app.scene.resources.set(name, resource);
        break;
      case "app":
        this.contextManager.app.resources.set(name, resource);
        break;
    }

    return resource;
  }
  
  registerResource(resource: ResourceApi["resources"]) {
    if (!resource || !resource.size) return;
    for (const res of resource) {
      let name = this.contextManager.nameFromNamespace(res.name, res.namespace, "resourceDefinition");
      if (this.resourcesDefinitions.has(name)) {
        this.logger.warn("Resource definition already registered", name);
        continue;
      }
      this.resourcesDefinitions.set(name, res);
      let resource: NewebResource | undefined;
      const scope = res.scope ?? "thread";
      switch (scope) {
        case "thread":
          resource = this.contextManager.app.scene.resources.get(name);
          break;
        case "app":
          resource = this.contextManager.app.resources.get(name);
          break;
        default:
          this.logger.warn("Unknown resource scope", scope, res);
          throw new Error("[ResourceFactory] Unknown resource scope");
      }
      const editor = res.tools.editor;
      const resourceType = editor.type;
      let defaultValue: ResourceData = null;
      switch (resourceType) {
        case "string":
          defaultValue = editor.default ?? null;
          break;
        case "number":
          defaultValue = editor.default ?? null;
          break;
        case "boolean":
        case "array":
        case "object":
          defaultValue = editor.default ?? null;
          break;
      }

      const resourceDataDef: ResourceDataDefInline = {
        type: "inline",
        name: res.name,
        data: defaultValue,
      };
      if (res.namespace) {
        resourceDataDef.namespace = res.namespace;
      }
      if (res.runtime) {
        resourceDataDef.runtime = res.runtime;
      }
      if (res.scope) {
        resourceDataDef.scope = res.scope;
      }
      if (res.id !== undefined) {
        resourceDataDef.id = res.id;
      }
      if (res.extensions) {
        this.resourceExtensions.set(res.extensions, res);
      }
      if (resource) {
        resource.attachDefinition(res);
        // Explicit scene data takes precedence over a registered default.
        if (resourceDataDef.id !== undefined ? !resource.resources.has(resourceDataDef.id) : !resource.mainResource) {
          resource.add(resourceDataDef);
        }
        continue;
      }
      resource = new NewebResource(
        this.contextManager.createId(this),
        this.contextManager,
        this.ResourceDefFactory,
        this.observableFactory.build<unknown>(name, resourceDataDef.data, "resource"),
        res,
        `${scope}:${scope==="thread"?this.contextManager.threadName:"app"}:${name}`,
      );
      resource.add(resourceDataDef);
      switch (scope) {
        case "thread":
          this.contextManager.app.scene.resources.set(name, resource);
          break;
        case "app":
          this.contextManager.app.resources.set(name, resource);
          break;
      }
    }
  }

  registerDefinitionUrl(url: string) {
    if (!url) return;
    if (this.knownUrls.has(url)) return;
    this.resourceUrlsNotLoaded.add(url);
  }

  getResource(scene: NewebScene, entity: NewebEntity, resourceDefConfig: ResourceConfiguration): NewebResource | undefined {
    const scope = resourceDefConfig.scope ?? "scene";
    let name = this.contextManager.nameFromNamespace(resourceDefConfig.name, resourceDefConfig.namespace, "resource");
    let resource:NewebResource|undefined;
    switch (scope) {
      case "scene":resource=scene.resources.get(name);break;
      case "entity":resource=entity.resources.get(name);break;
      case "app":resource=this.contextManager.app.resources.get(name);break;
      case "thread":resource=this.contextManager.app.scene.resources.get(name);break;
      default:throw new Error(`[ComponentFactory] unknown resource scope ${resourceDefConfig.scope}`);
    }
    resource?.attachDefinition(resourceDefConfig);
    return resource;
  }
}
