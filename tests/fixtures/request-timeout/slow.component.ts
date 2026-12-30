import { Component, inject, registerMethod } from "@neweb/api";
import type { NewebCommunication } from "@neweb";
export let communication:NewebCommunication|undefined;
registerMethod(()=>new Promise<never>(()=>{}),{name:"pending"});
export default Component(()=>{communication=inject("config").communication;},{name:"slowcheck"});
