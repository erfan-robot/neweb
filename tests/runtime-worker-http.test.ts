import { Neweb } from "../packages/engine/packages/core/neweb.ts";
import * as fixture from "./fixtures/worker-contracts/host.component.ts";
import type { UUIDDef } from "@neweb";
function check(condition:unknown,message:string):asserts condition{if(!condition)throw Error(message);}
async function bounded<T>(promise:Promise<T>,ms=5000):Promise<T>{let timer:ReturnType<typeof setTimeout>|undefined;try{return await Promise.race([promise,new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(Error("worker HTTP timeout")),ms)})])}finally{if(timer!==undefined)clearTimeout(timer)}}
const clientId:UUIDDef="11111111-2222-4333-8444-555555555555";
Deno.test("server Worker and distinct client Worker transfer typed RPC data over loopback HTTP",async()=>{
 const host=new Neweb({sceneConfig:{isHost:true,mode:"prod",hostConfig:{guards:[{engineId:clientId}]}}});const hostRunning=host.startFromUrl(new URL("./fixtures/worker-contracts/host.scene.json",import.meta.url));
 let server:Deno.HttpServer|undefined;let client:Neweb|undefined;let clientRunning:Promise<unknown>|undefined;
 try{
  check(await bounded(host.loaded),"server configured Worker loaded");const hostComm=fixture.communication;check(hostComm,"host main comm");
  const workerId=[...hostComm.threads].find(id=>typeof id==="string"&&hostComm.remoteMethods[id as UUIDDef]?.["workercheck::default@who"]);
  check(workerId,"server Worker publishes its own method ID to main");
  server=Deno.serve({hostname:"127.0.0.1",port:38091,onListen:()=>{}},hostComm.serverClientCommunication.httpEmitter);
  client=new Neweb({sceneConfig:{clientConfig:{engineId:clientId,host:{url:"http://127.0.0.1:38091/rpc"}}}});clientRunning=client.startFromUrl(new URL("./fixtures/worker-http/client.scene.json",import.meta.url));
  check(await bounded(client.loaded),"client configured Worker loaded");const comm=fixture.communication;check(comm&&comm!==hostComm,"client comm distinct");
  const result=comm.emit({from:clientId,to:"client-worker",sync:0,command:{action:"callMethod",method:"clientworker::default@forward",params:{value:42}}});check(result,"client-worker call dispatched");
  const settled=await bounded(result.onComplete());check(result.stage==="completed","client Worker replied");const data=settled.data;
  check(data&&typeof data==="object"&&"clientWorker" in data&&data.clientWorker!==clientId&&"clientThread" in data&&data.clientThread==="client-worker"&&"clientRuntime" in data&&data.clientRuntime==="deno"&&"server" in data,"client Worker identity");
  const remote=data.server;check(remote&&typeof remote==="object"&&"thread" in remote&&remote.thread==="worker-one"&&"engineId" in remote&&remote.engineId===workerId&&"value" in remote&&JSON.stringify(remote.value)==='{"value":42}',"server Worker returned original payload");
  check(comm.results.size===0&&hostComm.results.size===0,"both main pending maps cleaned");
 }finally{if(client){await bounded(client.shutDown());await bounded(clientRunning!)}if(server){await server.shutdown();await server.finished}await bounded(host.shutDown());await bounded(hostRunning);}
});
