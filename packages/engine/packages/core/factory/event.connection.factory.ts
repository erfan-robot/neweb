import type {
  Logger, NewebContextManager, NewebScene, NewebObject, NewebApp,
  ConnectionDef, ConnectableDef, NewebObservableFactory, Observable,
  NewebEntity, SignalType, StreamEndpoint
} from "../index.ts";
import { NewebEventConnection } from "../index.ts";

type ConnectionScope = {
  inputs: Map<string, Observable<unknown>>;
  events: Map<string, Observable<unknown>>;
  signals: Map<string, Observable<SignalType>>;
  connections: Map<string, NewebEventConnection>;
};

export class EventConnectionFactory implements NewebObject {
  public static objectName: string = "EventConnectionFactory";
  get url(): string { return import.meta.url; }
  get objectName(): string { return EventConnectionFactory.objectName; }

  public app: NewebApp;
  public readonly id: number = 0;
  private contextManager: NewebContextManager;
  private logger: Logger;
  private observableFactory: NewebObservableFactory;

  constructor(id: number, contextManager: NewebContextManager, observableFactory: NewebObservableFactory) {
    this.id = id;
    this.contextManager = contextManager;
    this.app = contextManager.app;
    this.logger = contextManager.getLogger(this);
    this.observableFactory = observableFactory;
  }

  buildFromScene(scene: NewebScene, connection: ConnectionDef): NewebEventConnection {
    switch (connection.scope) {
      case "app": return this.build(this.app, connection);
      case "thread": return this.build(this.app.scene, connection);
      case "scene": return this.build(scene, connection);
      default:
        this.logger.warn("Connection scope not allowed in scene", connection);
        throw new Error(`Invalid scene connection scope: ${connection.scope}`);
    }
  }

  buildFromEntity(_scene: NewebScene, entity: NewebEntity, connection: ConnectionDef): NewebEventConnection {
    if (connection.scope !== "entity") throw new Error(`Invalid entity connection scope: ${connection.scope}`);
    return this.build(entity, connection);
  }

  private build(scope: ConnectionScope, connection: ConnectionDef): NewebEventConnection {
    const name = this.contextManager.nameFromNamespace(connection.name, connection.namespace, "connection");
    const existing = scope.connections.get(name);
    if (existing) return existing;
    const from = this.endpoint(scope, connection.from);
    const to = this.endpoint(scope, connection.to);
    const result = new NewebEventConnection(
      this.contextManager.createId(this), this.contextManager, name, from, to, connection.stream
    );
    scope.connections.set(name, result);
    return result;
  }

  private endpoint(scope: ConnectionScope, definition: ConnectableDef): StreamEndpoint {
    const name = this.contextManager.nameFromNamespace(definition.name, definition.namespace, definition.type);
    if (definition.type === "signal") {
      const observable = scope.signals.get(name) ?? this.observableFactory.build<SignalType>(name, undefined, "signal");
      scope.signals.set(name, observable);
      return {
        addListener: listener => observable.addListener(listener),
        removeListener: listener => observable.removeListener(listener),
        // A signal represents occurrence, not a payload. Preserve null/undefined;
        // payload-bearing sources produce a payloadless notification.
        emit: data => observable.emit(data === null ? null : undefined),
      };
    }
    const map = definition.type === "input" ? scope.inputs : scope.events;
    const observable = map.get(name) ?? this.observableFactory.build<unknown>(name, undefined, definition.type);
    map.set(name, observable);
    return {
      addListener: listener => observable.addListener(listener),
      removeListener: listener => observable.removeListener(listener),
      emit: data => {
        if (definition.type === "input") observable.data = data;
        observable.emit(data);
      },
    };
  }
}
