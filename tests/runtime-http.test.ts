import { Neweb } from "../packages/engine/packages/core/neweb.ts";
import * as fixture from "./fixtures/rpc-contracts/a.component.ts";
import type { UUIDDef } from "@neweb";
function check(condition:unknown,message:string):asserts condition{if(!condition)throw Error(message);}
const allowed:UUIDDef="11111111-2222-4333-8444-555555555555";
const denied:UUIDDef="aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
const url="http://127.0.0.1:38091/rpc";
async function waitFor(predicate:()=>boolean){for(let i=0;i<60;i++){if(predicate())return;await new Promise(r=>setTimeout(r,20))}throw Error("connection not ready");}
async function bounded<T>(promise:Promise<T>):Promise<T>{let timer:ReturnType<typeof setTimeout>|undefined;try{return await Promise.race([promise,new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(Error("correlated HTTP result timeout")),1200)})])}finally{if(timer!==undefined)clearTimeout(timer)}}
Deno.test("HTTP host denies unknown guard and control messages and preserves correlated result envelope",async()=>{
 const host=new Neweb({sceneConfig:{isHost:true,mode:"prod",hostConfig:{guards:[{engineId:allowed}]}}});
 const hostRunning=host.startFromUrl(new URL("./fixtures/rpc-contracts/rpc.scene.json",import.meta.url));
 try{
  check(await host.loaded,"host started");const tool=fixture.tool;check(tool,"host tool");const handle=tool.communication.serverClientCommunication.httpEmitter;
  const forbidden=await handle(new Request(url+"?engineId="+denied));check(!forbidden.ok,"unknown guard denied");
  const accepted=await handle(new Request(url+"?engineId="+allowed));check(accepted.ok,"whitelisted client accepted");
  const request=(command:unknown)=>new Request(url,{method:"POST",body:JSON.stringify({from:allowed,to:host.engineId,sync:0,command})});
  const control=await handle(request({action:"destroyAll"}));check(!control.ok,"remote control action rejected");
  const res=await handle(request({action:"callMethod",method:"a::default@later",params:0}));check(res.ok,"RPC transport status");
  const body=await res.json();check(body.sync===0&&body.from===host.engineId&&body.to===allowed&&body.command.action==="result"&&body.command.data===0,"correlated envelope preserves zero and awaited result");
  check(tool.communication.results.size===0,"host has no pending result leak");
 }finally{await host.shutDown();await hostRunning;}
});
Deno.test("real loopback HTTP client handshake and remote RPC settle success and failure",async()=>{
 const host=new Neweb({sceneConfig:{isHost:true,mode:"prod",hostConfig:{guards:[{engineId:allowed}]}}});const hostRunning=host.startFromUrl(new URL("./fixtures/rpc-contracts/rpc.scene.json",import.meta.url));
 let server:Deno.HttpServer|undefined;let client:Neweb|undefined;let clientRunning:Promise<unknown>|undefined;
 try{
  check(await host.loaded,"host started");const hostTool=fixture.tool;check(hostTool,"host tool");
  server=Deno.serve({hostname:"127.0.0.1",port:38091,onListen:()=>{}},hostTool.communication.serverClientCommunication.httpEmitter);
  client=new Neweb({sceneConfig:{clientConfig:{engineId:allowed,host:{url}},singleThread:true}});clientRunning=client.startFromUrl(new URL("./fixtures/rpc-contracts/rpc.scene.json",import.meta.url));
  check(await client.loaded,"client started");const clientTool=fixture.tool;check(clientTool&&clientTool!==hostTool,"distinct engine tool");const comm=clientTool.communication;
  await waitFor(()=>comm.serverClientCommunication.isConnected&&comm.serverClientCommunication.hostId===host.engineId);
  const result=comm.emit({from:allowed,to:host.engineId,sync:0,command:{action:"callMethod",method:"a::default@later",params:false}});check(result,"request exists");
  check((await bounded(result.onComplete())).data===false&&result.stage==="completed","real HTTP transport preserves false");
  const missing=comm.emit({from:allowed,to:host.engineId,sync:1,command:{action:"callMethod",method:"a::default@missing",params:null}});check(missing,"missing request exists");check((await bounded(missing.onComplete())).error?.length&&missing.stage==="failed","real HTTP error delivered");
  check(comm.results.size===0&&hostTool.communication.results.size===0,"host and client request maps cleaned");
 }finally{if(client){await client.shutDown();await clientRunning}if(server){await server.shutdown();await server.finished}await host.shutDown();await hostRunning;}
});
