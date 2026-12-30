import { Component, inject, registerMethod } from "@neweb/api";
import type { NewebCommunication } from "@neweb";
let communication:NewebCommunication|undefined;
registerMethod((value:unknown)=>({value,engineId:communication?.engineId,thread:communication?.threadName}),{name:"who"});
export default Component(()=>{communication=inject("config").communication;},{name:"workercheck"});
