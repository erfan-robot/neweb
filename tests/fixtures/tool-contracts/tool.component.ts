import { Component, inject } from "@neweb/api";
import type { NewebTool } from "@neweb";
export let tool: NewebTool | undefined;
export default Component(()=>{tool=inject("tool");},{name:"toolcheck",tools:{version:"1.0.0",isToolComponent:true}});
