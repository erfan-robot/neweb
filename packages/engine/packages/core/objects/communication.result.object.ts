import type { NewebEventResult, NewebEventResultAction, NewebEventSync } from "./../../api/api.d.ts";

type NewebCommunicationResultState = "processing" | "completed" | "failed";

export class NewebCommunicationResult {

  public readonly sync: NewebEventSync;
  public resultAction: NewebEventResultAction;
  public data: unknown;
  public errors?: string[];

  public promise: Promise<{ error?: string[], data?: unknown }> | undefined;
  public resolve: (value: { error?: string[], data?: unknown }) => void;

  get state(): NewebCommunicationResultState {
    return this._stage;
  }

  get serialized(): NewebEventResult {
    return {
      action: "result",
      data: this.data,
      errors: this.errors,
      resultAction: this.resultAction
    };
  }

  set stage(stage: NewebCommunicationResultState) {
    if (this._stage !== "processing") return;
    this._stage = stage;
    if (this.resolve) {
      this.resolve({
        error: this.errors,
        data: this.data
      });
    }
  }

  private _stage: NewebCommunicationResultState = "processing";

  constructor(sync: NewebEventSync) {
    this.sync = sync;
  }

  async onComplete(): Promise<{ error?: string[], data?: unknown }> {
    if (this._stage === "completed") {
      return {
        error: this.errors,
        data: this.data
      };
    }
    if (this.promise) {
      return this.promise;
    }
    const { promise, resolve } = Promise.withResolvers();
    this.promise = promise;
    this.resolve = resolve;
    return promise;
  }

}