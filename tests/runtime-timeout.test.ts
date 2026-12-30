import { Neweb } from "../packages/engine/packages/core/neweb.ts";
import * as fixture from "./fixtures/request-timeout/slow.component.ts";
function check(condition:unknown,message:string):asserts condition{if(!condition)throw Error(message);}
async function bounded<T>(promise:Promise<T>,ms=600):Promise<T>{let timer:ReturnType<typeof setTimeout>|undefined;try{return await Promise.race([promise,new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(Error("request never settled")),ms)})])}finally{if(timer!==undefined)clearTimeout(timer)}}
Deno.test("request timeout rejects wrong action and late result without pending map leak",async()=>{
 const engine=new Neweb();const started=engine.startFromUrl(new URL("./fixtures/request-timeout/slow.scene.json",import.meta.url));
 try{check(await engine.loaded,"slow fixture loaded");const comm=fixture.communication;check(comm,"communication exists");const request=comm.emit({from:engine.engineId,to:engine.engineId,sync:0,command:{action:"callMethod",method:"slowcheck::default@pending"}});check(request,"pending request");
 comm.emit({from:engine.engineId,to:engine.engineId,sync:0,command:{action:"result",resultAction:"createNeweb",data:"wrong"}});check(request.stage==="processing","wrong result action must not settle");
 const value=await bounded(request.onComplete());check(request.state==="failed"&&value.error?.some(e=>e.includes("timeout")),"bounded request times out");check(comm.results.size===0,"pending removed");
 comm.emit({from:engine.engineId,to:engine.engineId,sync:0,command:{action:"result",resultAction:"callMethod",data:"late"}});check(String(request.stage)==="failed"&&request.data===undefined,"late result ignored");
 }finally{await engine.shutDown();await started;}
});
Deno.test("shutdown settles outstanding requests and clears request timers",async()=>{
 const engine=new Neweb();const started=engine.startFromUrl(new URL("./fixtures/request-timeout/slow.scene.json",import.meta.url));check(await engine.loaded,"slow loaded");const comm=fixture.communication;check(comm,"communication exists");
 const request=comm.emit({from:engine.engineId,to:engine.engineId,sync:0,command:{action:"callMethod",method:"slowcheck::default@pending"}});check(request,"pending request");await engine.shutDown();await started;
 const result=await bounded(request.onComplete());check(request.stage==="failed"&&result.error?.some(e=>e.includes("shutdown"))&&comm.results.size===0,"shutdown closes pending requests immediately");
});
