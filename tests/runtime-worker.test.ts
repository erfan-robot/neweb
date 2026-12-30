import { Neweb } from "../packages/engine/packages/core/neweb.ts";
import * as fixture from "./fixtures/worker-contracts/host.component.ts";
function check(condition:unknown,message:string):asserts condition{if(!condition)throw Error(message);}
async function bounded<T>(promise:Promise<T>,ms=2000):Promise<T>{let timer:ReturnType<typeof setTimeout>|undefined;try{return await Promise.race([promise,new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(Error("real worker result timeout")),ms)})])}finally{if(timer!==undefined)clearTimeout(timer)}}
Deno.test("configured child runs in a real distinct worker and returns correlated RPC",async()=>{
 const engine=new Neweb();const started=engine.startFromUrl(new URL("./fixtures/worker-contracts/host.scene.json",import.meta.url));
 try{
  check(await bounded(engine.loaded),"configured worker scene loaded");const comm=fixture.communication;check(comm,"host communication");
  const result=comm.emit({from:engine.engineId,to:"worker-one",sync:0,command:{action:"callMethod",method:"workercheck::default@who",params:42}});check(result,"request exists");
  const value=await bounded(result.onComplete());check(result.stage==="completed"&&!value.error,"worker RPC success");
  const data=value.data;check(data&&typeof data==="object"&&"thread" in data&&data.thread==="worker-one"&&"engineId" in data&&data.engineId!==engine.engineId&&"value" in data&&data.value===42,"actual distinct worker echoed payload");
  check(comm.results.size===0,"host pending results cleaned");
 }finally{await bounded(engine.shutDown(),1000);await bounded(started,1000);}
});
