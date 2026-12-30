import type { NewebContextManager, NewebObject, Logger, StreamType } from "./../index.d.ts";

export interface StreamEndpoint {
  addListener(listener: (data: unknown) => void): void;
  removeListener(listener: (data: unknown) => void): void;
  emit(data: unknown): void;
}

export class NewebEventConnection implements NewebObject {
  public static objectName: string = "NewebEventConnection";
  get url(): string { return import.meta.url; }
  get objectName(): string { return NewebEventConnection.objectName; }
  public readonly name: string;
  public readonly id: number = 0;
  private logger: Logger;
  private subscriptions: Array<() => void> = [];
  private forwarding = false;

  constructor(id: number, contextManager: NewebContextManager, name: string, from: StreamEndpoint, to: StreamEndpoint, stream: StreamType = "sync") {
    this.id = id;
    this.name = name;
    this.logger = contextManager.getLogger(this);
    switch (stream) {
      case "read": this.bridge(to, from); break;
      case "write": this.bridge(from, to); break;
      case "sync": this.bridge(from, to); this.bridge(to, from); break;
      default: this.logger.warn("unknown stream type", stream);
    }
  }

  private bridge(from: StreamEndpoint, to: StreamEndpoint): void {
    const listener = (data: unknown) => {
      // Only suppress synchronous reentry, not future equal-valued emissions.
      if (this.forwarding) return;
      this.forwarding = true;
      try { to.emit(data); }
      finally { this.forwarding = false; }
    };
    from.addListener(listener);
    this.subscriptions.push(() => from.removeListener(listener));
  }

  destroy(): void {
    for (const unsubscribe of this.subscriptions.splice(0)) unsubscribe();
  }
}
