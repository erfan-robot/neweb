import { Component, CreateResource, getResource, onReady } from "@neweb/api";
import type { ResourceConfiguration } from "@neweb/api";
const sceneResource:ResourceConfiguration={name:"scene.resource",scope:"scene",tools:{version:"1.0.0",editor:{name:"scene",type:"number"}}};
const threadResource:ResourceConfiguration={name:"thread.default",scope:"thread",tools:{version:"1.0.0",editor:{name:"thread",type:"number",default:7}}};
const appResource:ResourceConfiguration={name:"app.default",scope:"app",tools:{version:"1.0.0",editor:{name:"app",type:"boolean"}}};
CreateResource(threadResource);
CreateResource(appResource);
export const values:unknown[]=[];
function Resources() {
 const scene=getResource(sceneResource);
 const thread=getResource(threadResource);
 const app=getResource(appResource);
 onReady(()=>{
   values.push(scene.mainResource?.data,scene.resources.get(0)?.data,scene.observable.data,thread.mainResource?.data,thread.observable.data,app.mainResource?.data,app.observable.data);
   scene.update(23);values.push(scene.observable.data);
 });
}
export default Component(Resources,{name:"resources"});
