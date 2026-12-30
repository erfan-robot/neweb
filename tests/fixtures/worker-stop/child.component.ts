import { Component, inject, registerMethod } from "@neweb/api";
import type { NewebCommunication } from "@neweb";
let communication: NewebCommunication | undefined;
let siblingWait: ReturnType<NonNullable<ReturnType<NewebCommunication["emit"]>>["onComplete"]> | undefined;
registerMethod((value: unknown) => ({value, threadId:communication?.engineId, threadName:communication?.threadName}), {name:"who"});
registerMethod(() => new Promise<never>(() => {
  setTimeout(() => { throw new Error("controlled worker stop fixture"); }, 20);
}), {name:"crash"});
registerMethod(() => new Promise<never>(() => {}), {name:"wait"});
registerMethod(() => {
  const worker = globalThis.self as unknown as Pick<Worker, "postMessage">;
  for (const value of [null, {}, {command:null}, {command:{action:42}}, {command:{action:"callMethod"}}]) worker.postMessage(value);
  return true;
}, {name:"malformed"});
registerMethod((target:unknown) => {
  if(typeof target !== "string" || !communication) throw Error("missing sibling target");
  const pending = communication.emit({from:communication.engineId,to:target,command:{action:"callMethod",method:"stopchild::default@wait"}});
  if (!pending) throw Error("missing sibling RPC");
  siblingWait = pending.onComplete();
  return true;
}, {name:"startSiblingWait"});
registerMethod(() => siblingWait, {name:"siblingReceipt"});
export default Component(() => { communication = inject("config").communication; }, {name:"stopchild"});
