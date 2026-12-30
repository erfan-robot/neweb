import { Component, inject, registerTypedMethod } from "@neweb/api";
import type { NewebTool } from "@neweb";
export let tool: NewebTool|undefined;
export let executions=0;
registerTypedMethod((value:number)=>{executions++;return value+1;},{name:"increment"},(value):value is number=>typeof value==="number");
export default Component(()=>{tool=inject("tool");},{name:"typed",tools:{version:"1.0.0",isToolComponent:true}});
