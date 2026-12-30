import { Component, ChildComponent, getResource } from "@neweb/api";
import type { NewebResource, ResourceConfiguration } from "@neweb";
export const config:ResourceConfiguration={name:"settings",scope:"scene",tools:{version:"1.0.0",editor:{name:"settings",type:"object",required:true,properties:{size:{name:"size",type:"number",required:true,min:1,max:10},label:{name:"label",type:"string",required:true}}}}};
export const consumers:NewebResource[]=[];
function attach(){consumers.push(getResource(config));}
ChildComponent(attach,{name:"second"});
export default Component(attach,{name:"schema"});
