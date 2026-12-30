import type { NewebEventResult, NewebEventResultAction, NewebEventSync } from "./../../api/api.d.ts";

type NewebCommunicationResultState = "processing" | "completed" | "failed";
type ResultValue = { error?: string[]; data?: unknown };

export class NewebCommunicationResult {
  public readonly sync: NewebEventSync;
  public resultAction: NewebEventResultAction | undefined;
  public data: unknown;
  public errors?: string[];

  private promise: Promise<ResultValue> | undefined;
  private resolve: ((value: ResultValue) => void) | undefined;
  private timer?: ReturnType<typeof setTimeout>;
  private _stage: NewebCommunicationResultState = "processing";

  get state(): NewebCommunicationResultState { return this._stage; }
  get stage(): NewebCommunicationResultState { return this._stage; }

  get serialized(): NewebEventResult {
    if (!this.resultAction) throw new Error("Result action is not set");
    return {action:"result",data:this.data,errors:this.errors,resultAction:this.resultAction};
  }

  set stage(stage: NewebCommunicationResultState) {
    if (this._stage !== "processing" || stage === "processing") return;
    this._stage = stage;
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer=undefined;
    this.resolve?.({error:this.errors,data:this.data});
    this.resolve = undefined;
  }

  constructor(sync: NewebEventSync, resultAction?: NewebEventResultAction) {
    this.sync = sync;
    this.resultAction = resultAction;
  }

  startTimeout(ms: number, onExpired: ()=>void): void {
    if (this._stage !== "processing" || this.timer !== undefined) return;
    this.timer=setTimeout(()=>{
      this.errors=[`request timeout after ${ms} ms`];
      this.stage="failed";
      onExpired();
    },ms);
  }

  async onComplete(): Promise<ResultValue> {
    if (this._stage !== "processing") return {error:this.errors,data:this.data};
    if (!this.promise) {
      const {promise,resolve}=Promise.withResolvers<ResultValue>();
      this.promise=promise;
      this.resolve=resolve;
    }
    return this.promise;
  }
}
