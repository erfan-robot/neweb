import { Component, inject, registerMethod, rpc } from "@neweb/api";
import type { NewebTool, NewebRrpc } from "@neweb";
export let tool: NewebTool | undefined;
export let callable:NewebRrpc|undefined;
registerMethod((value:unknown)=>value,{name:"echo"});
registerMethod((value:unknown)=>Promise.resolve(value),{name:"later"});
export default Component(()=>{tool=inject("tool");callable=rpc("a::default@echo",{local:true});},{name:"a",tools:{version:"1.0.0",isToolComponent:true}});
