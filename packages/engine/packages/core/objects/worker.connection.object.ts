import type { NewebContextManager, Logger, NewebObject, NewebCommunication } from "./../index.d.ts";
import type { ThreadEvent, NewebMessage, NewebEventActionType } from "../thread/event.type.ts";

export type EventProvider = Pick<
  Worker,
  "addEventListener" | "removeEventListener" | "postMessage"
>;

export class NewebWorkerConnection implements NewebObject {
  public static objectName: string = "NewebWorkerConnection";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebWorkerConnection.objectName;
  }

  public communication: NewebCommunication | undefined;
  public readonly id: number = 0;
  
  private eventProvider: EventProvider | undefined;
  private listener: EventListener | undefined;
  
  private readonly logger: Logger;
  private readonly contextManager: NewebContextManager;

  constructor(
    id: number,
    contextManager: NewebContextManager,
  ) {
    this.id = id;
    this.contextManager = contextManager;
    this.logger = this.contextManager.getLogger(this);
    this.listener = this.onEvent.bind(this) as EventListener;
  }

  setProvider(eventProvider: EventProvider) {
    if (this.eventProvider) {
      this.eventProvider.removeEventListener("message", this.listener as EventListener);
    }
    this.listener = this.onEvent.bind(this) as EventListener;
    this.eventProvider = eventProvider;
    eventProvider.addEventListener("message", this.listener as EventListener);
  }

  clearProvider() {
    if (this.eventProvider && this.listener) {
      this.eventProvider.removeEventListener("message", this.listener);
    }
    this.eventProvider = undefined;
    this.listener = undefined;
  }

  private onEvent(event: ThreadEvent) {
    try {
      if (!event.isTrusted) return;
      this.communication!.emitThreadMessage(event);
    } catch (e) {
      this.logger.warn("something went wrong on message from dispatcher", e);
      throw new Error(
        "[NewebWorkerConnection] Warning something went wrong on message from dispatcher",
      );
    }
  }

  dispatchEvent<T extends NewebEventActionType>(event: NewebMessage<T>) {
    if (!this.eventProvider) return;
    this.eventProvider.postMessage(event);
  }

}