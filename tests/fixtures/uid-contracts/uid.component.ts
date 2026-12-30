import { Component, ChildComponent, findComponent, onInit, onReady, inject } from "@neweb/api";
export let targetInitialized=false;
export const observations:Array<{waiter:string;uid:unknown;target:unknown;version:unknown;initialized:boolean}>=[];
function wait(waiter:string) {
 const reference=findComponent({by:"uid",uid:0});
 onReady(()=>{ observations.push({waiter,uid:reference?.uid,target:reference?.ref,version:reference?.version,initialized:targetInitialized}); });
}
ChildComponent(()=>wait("a"),{name:"a"});
ChildComponent(()=>wait("b"),{name:"b"});
function Target() {
 onInit(async()=>{await Promise.resolve();targetInitialized=true;});
 return "target";
}
export default Component(Target,{name:"uidcheck"});
