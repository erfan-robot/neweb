import type { Logger, NewebContextManager, NewebScene, NewebObject, NewebApp, ConnectionDef, NewebObservableFactory, Observable, NewebEntity } from "../index.ts";
import { NewebEventConnection } from "../index.ts";

export class EventConnectionFactory implements NewebObject {
  public static objectName: string = "EventConnectionFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return EventConnectionFactory.objectName;
  }

  public app: NewebApp; // not readonly set from outside
  public readonly id: number = 0;

  private contextManager: NewebContextManager;
  private logger: Logger;
  private observableFactory: NewebObservableFactory;

  constructor(
    id: number,
    contextManager: NewebContextManager,
    observableFactory: NewebObservableFactory
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.app = contextManager.app;
    this.logger = contextManager.getLogger(this);
    this.observableFactory = observableFactory;
  }

  buildFromScene(scene: NewebScene, connection: ConnectionDef) {
    let rConnection: NewebEventConnection | undefined;
    let host: Observable<any> | undefined;
    switch (connection.scope) {
      case "app": {
        rConnection = this.app.connections.get(connection.name);
        if (!rConnection) {
          host = this.app.events.get(connection.action);
          if (!host) {
            host = this.observableFactory.build(connection.action, null, "event");
            this.app.events.set(connection.action, host);
          }
        }
        break;
      }
      case "thread": {
        rConnection = this.app.scene.connections.get(connection.name);
        if (!rConnection) {
          host = this.app.scene.events.get(connection.action);
          if (!host) {
            host = this.observableFactory.build(connection.action, null, "event");
            this.app.scene.events.set(connection.action, host);
          }
        }
        break;
      }
      case "scene": {
        rConnection = scene.connections.get(connection.name);
        if (!rConnection) {
          host = scene.events.get(connection.action);
          if (!host) {
            host = this.observableFactory.build(connection.action, null, "event");
            scene.events.set(connection.action, host);
          }
        }
        break;
      }
      default:
        this.logger.warn(`Connection scope not allowed in this context:`, connection);
        throw new Error(`[EventConnectionFactory] Connection scope not allowed in this context: ${connection.scope}`);
    }
    if (rConnection) {
      return rConnection;
    }
    if (!host) {
      this.logger.warn(`Couldnt create host:`, connection);
      throw new Error(`[EventConnectionFactory]  Couldnt create host: ${connection.scope}`);
    }
    let target: Observable<any> | undefined;
    const connectionTarget = connection.bind.target;
    const actionName = connection.bind.action;
    switch(connectionTarget) {
      case "app": {
        target = this.app.events.get(actionName);
        if (!target) {
          target = this.observableFactory.build(actionName, null, "event");
          this.app.events.set(actionName, target);
        }
        break;
      }
      case "thread": {
        target = this.app.scene.events.get(actionName);
        if (!target) {
          target = this.observableFactory.build(actionName, null, "event");
          this.app.events.set(actionName, target);
        }
        break;
      }
      case "scene": {
        target = scene.events.get(actionName);
        if (!target) {
          target = this.observableFactory.build(actionName, null, "event");
          this.app.events.set(actionName, target);
        }
        break;
      }
      default: {
        const entity = scene.entityUidMap.get(connectionTarget.entityId);
        if (!entity) {
          this.logger.warn(`Entity with the id not found in scene:`, connection);
          throw new Error(`Connection target not allowed in this context: ${connection.bind.target}`);
        }
        target = scene.events.get(actionName);
        if (!target) {
          target = this.observableFactory.build(actionName, null, "event");
          this.app.events.set(actionName, target);
        }
      }
    }

    if (!target) {
      this.logger.warn(`Couldnt create target:`, connection);
      throw new Error(`[EventConnectionFactory]  Couldnt create target: ${connection.scope}`);
    }

    rConnection = new NewebEventConnection(this.contextManager.createId(this), this.contextManager, connection.name, host, target, connection.stream);
    switch(connection.scope) {
      case "app": {
        this.app.connections.set(connection.name, rConnection);
        break;
      }
      case "thread": {
        this.app.scene.connections.set(connection.name, rConnection);
        break;
      }
      case "scene": {
        scene.connections.set(connection.name, rConnection);
        break;
      }
    }

    return rConnection;
  }

  buildFromEntity(scene: NewebScene, entity: NewebEntity, connection: ConnectionDef) {
    let rConnection: NewebEventConnection | undefined = entity.connections.get(connection.name);
    if (rConnection) {
      return rConnection;
    }
    let host = entity.events.get(connection.action);
    if (!host) {
      host = this.observableFactory.build(connection.action, null, "event") as Observable<any>;
      entity.events.set(connection.action, host);
    }
    if (!host) {
      this.logger.warn(`Couldnt create host:`, connection);
      throw new Error(`[EventConnectionFactory]  Couldnt create host: ${connection.scope}`);
    }
    let target: Observable<any> | undefined;
    const connectionTarget = connection.bind.target;
    const actionName = connection.bind.action;
    switch(connectionTarget) {
      case "app": {
        target = this.app.events.get(actionName);
        if (!target) {
          target = this.observableFactory.build(actionName, null, "event");
          this.app.events.set(actionName, target);
        }
        break;
      }
      case "thread": {
        target = this.app.scene.events.get(actionName);
        if (!target) {
          target = this.observableFactory.build(actionName, null, "event");
          this.app.events.set(actionName, target);
        }
        break;
      }
      case "scene": {
        target = scene.events.get(actionName);
        if (!target) {
          target = this.observableFactory.build(actionName, null, "event");
          this.app.events.set(actionName, target);
        }
        break;
      }
      default: {
        const entity = scene.entityUidMap.get(connectionTarget.entityId);
        if (!entity) {
          this.logger.warn(`Entity with the id not found in scene:`, connection);
          throw new Error(`Connection target not allowed in this context: ${connection.bind.target}`);
        }
        target = entity.events.get(actionName);
        if (!target) {
          target = this.observableFactory.build(actionName, null, "event");
          entity.events.set(actionName, target);
        }
      }
    }

    if (!target) {
      this.logger.warn(`Couldnt create target:`, connection);
      throw new Error(`[EventConnectionFactory]  Couldnt create target: ${connection.scope}`);
    }

    rConnection = new NewebEventConnection(this.contextManager.createId(this), this.contextManager, connection.name, host, target, connection.stream);
    entity.connections.set(connection.name, rConnection);

    return rConnection;
  }

}
