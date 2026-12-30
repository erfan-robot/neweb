import { Component, rpc, registerMethod, inject } from "@neweb/api";
import type { NewebRrpc, NewebCommunication } from "@neweb";
import { newebRuntimeDetection } from "@neweb";
let remote:NewebRrpc|undefined;let communication:NewebCommunication|undefined;
registerMethod(async (params:unknown)=>({clientWorker:communication?.engineId,clientThread:communication?.threadName,clientRuntime:newebRuntimeDetection(),server:await remote?.call(params)}),{name:"forward"});
export default Component(()=>{remote=rpc("workercheck::default@who");communication=inject("config").communication;},{name:"clientworker"});
