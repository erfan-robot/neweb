import type { Neweb, NewebObject, NewebOptions } from "./../index.d.ts";
import type { NewebMessage, ThreadEvent } from "./event.type.ts";
import { Logger } from "./../index.ts";
import { threadManager } from "./thread.manager.ts";

type NewebConstructor = new (options: NewebOptions) => Neweb;

export class NewebFactory implements NewebObject {
  public static objectName: string = "NewebFactory";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebFactory.objectName;
  }

  public readonly id: number = 0;

  private static _construtor: NewebFactory | undefined;
  private isStopped = false;

  private logger: Logger = undefined as unknown as Logger;

  private listener = (event: ThreadEvent) => {
    void this.onMessage(event);
  };

  constructor() {
    if (NewebFactory._construtor) {
      return NewebFactory._construtor;
    }
    this.id = Date.now();
    NewebFactory._construtor = this;
    this.logger = new Logger(this);
    this.init();
    threadManager.stop();
    return NewebFactory._construtor;
  }

  stop() {
    this.isStopped = true;
    (globalThis.self as unknown as Worker)?.removeEventListener(
      "message",
      this.listener,
    );
  }

  private init() {
    (globalThis.self as unknown as Worker)?.addEventListener(
      "message",
      this.listener,
    );
  }

  private async onMessage(event: ThreadEvent) {
    this.logger.debug("[onMessage]", event);
    const payload = event.data.command;
    const commandType = payload?.action;
    switch (commandType) {
      case "createThreadManager": {
        this.stop();
        break;
      }
      case "createNeweb": {
        try {
          if (this.isStopped) return;
          this.isStopped = true;
          (globalThis.self as unknown as Worker)?.removeEventListener(
            "message",
            this.listener,
          );
          this.bootstrapNeweb(event.data as NewebMessage<"createNeweb">);
        } catch (e) {
          this.logger.error("could not load neweb from Url", e);
        }
        break;
      }
    }
  }

  private dispatchMessage(event: NewebMessage<"result">) {
    (globalThis.self as unknown as Worker)?.postMessage(event);
  }

  private async bootstrapNeweb(message: NewebMessage<"createNeweb">) {
    try {
      const payload = message.command;
      const newebUrl = new URL(payload.newebUrl);
      const newebModule: { Neweb: NewebConstructor } = await import(/* @vite-ignore */newebUrl.href);
      this.logger.debug("Loaded Neweb module", newebModule);
      const Neweb = newebModule.Neweb;
      const neweb: Neweb = new Neweb({
        threadName: payload.threadName,
        sceneConfig: payload.config,
        worker: {
          threadId: payload.threadId,
          remote: payload.remote,
          threadManagerId: payload.threadManagerId,
          clientId: payload.newebId
        },
      });
      if (message.sync !== undefined) {
        const newebBuildResul: NewebMessage<"result"> = {
          from: payload.threadId,
          to: message.from,
          sync: message.sync,
          command: {
            action: "result",
            resultAction: "createNeweb",
            data: payload.threadId
          }
        }
        this.dispatchMessage(newebBuildResul);
      }
      this.logger.debug("starting neweb from worker", neweb);
    } catch (error) {
      this.logger.error("could not bootstrap neweb", error);
      if (message.sync !== undefined) this.dispatchMessage({from:message.command.threadId,to:message.from,sync:message.sync,command:{action:"result",resultAction:"createNeweb",data:undefined,errors:[String(error)]}});
    }
  }
}

export const newebFactory = new NewebFactory();
