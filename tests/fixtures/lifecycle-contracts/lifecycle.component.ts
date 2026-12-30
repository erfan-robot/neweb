import { Component, ChildComponent, input, onInit, onReady, onDestroy } from "@neweb/api";
export const calls:string[]=[];export const emitters:Array<(value:number)=>void>=[];
function attach(scope:string){const value=input("lifecycle.value",{data:0,scope:"app"});value.addListener(()=>calls.push('event:'+scope));emitters.push(v=>value.emit(v));onInit(()=>{calls.push('init:'+scope)});onReady(()=>{calls.push('ready:'+scope)});onDestroy(()=>{calls.push('destroy:'+scope)});}
ChildComponent(()=>attach("app"),{name:"app"});ChildComponent(()=>attach("thread"),{name:"thread"});ChildComponent(()=>attach("scene"),{name:"scene"});
export default Component(()=>attach("entity"),{name:"lifecyclecheck"});
