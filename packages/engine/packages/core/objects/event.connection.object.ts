import type {
  NewebContextManager,
  NewebObject,
  Logger,
  StreamType,
  Observable
} from "./../index.d.ts";

export class NewebEventConnection implements NewebObject {
  public static objectName: string = "NewebEventConnection";

  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return NewebEventConnection.objectName;
  }

  public readonly name: string;
  public readonly id: number = 0;

  private contextManager: NewebContextManager;
  private logger: Logger;
  private o1: Observable;
  private o2: Observable;
  private stream: StreamType = "sync";
  private bridgeA: ((data: unknown) => void) | undefined;
  private bridgeB: ((data: unknown) => void) | undefined;

  constructor(id: number, contextManager: NewebContextManager, name: string, o1: Observable, o2: Observable, stream?: StreamType) {
    this.id = id;
    this.contextManager = contextManager;
    this.name = name;
    this.logger = this.contextManager.getLogger(this);
    this.o1 = o1;
    this.o2 = o2;
    this.stream = stream || "sync";
    this.init();
  }

  private init() {
    const o1 = this.o1;
    const o2 = this.o2;
    switch (this.stream) {
      case "read": {
        this.bridgeA = (data: unknown) => o1.emit(data);
        o2.addListener(this.bridgeA);
        break;
      }
      case "write": {
        this.bridgeB = (data: unknown) => o2.emit(data);
        o1.addListener(this.bridgeB);
        break;
      }
      case "sync": {
        let tmp: unknown;
        this.bridgeA = (data: unknown) => {
          if (tmp === data) return;
          tmp = data;
          o2.emit(data);
        };
        this.bridgeB = (data: unknown) => {
          if (tmp === data) return;
          tmp = data;
          o1.emit(data);
        };
        o1.addListener(this.bridgeA);
        o2.addListener(this.bridgeB);
        break;
      }
      default:
        this.logger.warn("unknwon stream type", this.stream);
    }
  }

  destroy() {
    switch (this.stream) {
      case "read":
        this.o2.removeListener(this.o1.emit);
        break;
      case "write":
        this.o1.removeListener(this.o2.emit);
        break;
      case "sync": {
        if (!this.bridgeA || !this.bridgeB) {
          this.logger.warn("Bridge not found");
          return;
        }
        this.o1.removeListener(this.bridgeA);
        this.o2.removeListener(this.bridgeB);
        break;
      }
      default:
        this.logger.warn("unknwon stream type", this.stream);
    }
    this.bridgeA = undefined;
    this.bridgeB = undefined;
  }

}
