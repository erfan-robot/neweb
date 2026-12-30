import { Neweb } from "../packages/engine/packages/core/neweb.ts";
import * as fixture from "./fixtures/rpc-contracts/a.component.ts";
import type { UUIDDef } from "@neweb";
function check(condition:unknown,message:string):asserts condition{if(!condition)throw Error(message);}
const allowed:UUIDDef="11111111-2222-4333-8444-555555555555",denied:UUIDDef="aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
const url="ws://127.0.0.1:38091/rpc";
async function bounded<T>(promise:Promise<T>,ms=1800):Promise<T>{let timer:ReturnType<typeof setTimeout>|undefined;try{return await Promise.race([promise,new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(Error("WS test timeout")),ms)})])}finally{if(timer!==undefined)clearTimeout(timer)}}
async function waitFor(predicate:()=>boolean){for(let i=0;i<80;i++){if(predicate())return;await new Promise(r=>setTimeout(r,20))}throw Error("WS handshake not ready");}
Deno.test("WebSocket guard rejects unregistered and malformed remote-control frames",async()=>{
 const host=new Neweb({sceneConfig:{isHost:true,mode:"prod",hostConfig:{guards:[{engineId:allowed}]}}});const running=host.startFromUrl(new URL("./fixtures/rpc-contracts/rpc.scene.json",import.meta.url));let server:Deno.HttpServer|undefined;const sockets:WebSocket[]=[];
 try{check(await host.loaded,"host startup");const tool=fixture.tool;check(tool,"host tool");const comm=tool.communication.serverClientCommunication;
 server=Deno.serve({hostname:"127.0.0.1",port:38091,onListen:()=>{}},req=>{const {socket,response}=Deno.upgradeWebSocket(req);const id=new URL(req.url).searchParams.get("engineId");comm.addWebSocket(socket,id===allowed?allowed:denied);return response;});
 const bad=new WebSocket(url+"?engineId="+denied);sockets.push(bad);const badClosed=new Promise<number>(resolve=>bad.addEventListener("close",e=>resolve(e.code),{once:true}));check(await bounded(badClosed)===1008&&!comm.clients.has(denied),"unknown socket guard rejected");
 const good=new WebSocket(url+"?engineId="+allowed);sockets.push(good);await bounded(new Promise<void>(resolve=>good.addEventListener("message",()=>resolve(),{once:true})));const closed=new Promise<number>(resolve=>good.addEventListener("close",e=>resolve(e.code),{once:true}));good.send(JSON.stringify({from:allowed,to:host.engineId,sync:0,command:{action:"destroyAll"}}));check(await bounded(closed)===1008,"remote control rejected and socket closed");check(host.running,"host remains alive");
 }finally{for(const socket of sockets)if(socket.readyState===WebSocket.OPEN||socket.readyState===WebSocket.CONNECTING)socket.close();if(server){await server.shutdown();await server.finished}await host.shutDown();await running;}
});
Deno.test("real loopback WebSocket RPC preserves result and rejects missing method",async()=>{
 const host=new Neweb({sceneConfig:{isHost:true,mode:"prod",hostConfig:{guards:[{engineId:allowed}]}}});const running=host.startFromUrl(new URL("./fixtures/rpc-contracts/rpc.scene.json",import.meta.url));let server:Deno.HttpServer|undefined;let client:Neweb|undefined;let clientRun:Promise<unknown>|undefined;
 try{check(await host.loaded,"host startup");const hostTool=fixture.tool;check(hostTool,"host tool");const hostComm=hostTool.communication.serverClientCommunication;
 server=Deno.serve({hostname:"127.0.0.1",port:38091,onListen:()=>{}},req=>{const {socket,response}=Deno.upgradeWebSocket(req);hostComm.addWebSocket(socket,allowed);return response;});
 client=new Neweb({sceneConfig:{clientConfig:{engineId:allowed,host:{wsUrl:url}}}});clientRun=client.startFromUrl(new URL("./fixtures/rpc-contracts/rpc.scene.json",import.meta.url));check(await client.loaded,"client loaded");const tool=fixture.tool;check(tool&&tool!==hostTool,"distinct client");const comm=tool.communication;await waitFor(()=>comm.serverClientCommunication.isConnected&&comm.serverClientCommunication.hostId===host.engineId);
 const result=comm.emit({from:allowed,to:host.engineId,sync:0,command:{action:"callMethod",method:"a::default@later",params:false}});check(result,"request exists");check((await bounded(result.onComplete())).data===false&&result.stage==="completed","false correlated response");
 const missing=comm.emit({from:allowed,to:host.engineId,sync:1,command:{action:"callMethod",method:"a::default@missing"}});check(missing,"missing request exists");check((await bounded(missing.onComplete())).error?.length&&missing.stage==="failed","missing result failure");check(comm.results.size===0&&hostTool.communication.results.size===0,"both maps cleaned");
 }finally{if(client){await client.shutDown();await clientRun}if(server){await server.shutdown();await server.finished}await host.shutDown();await running;}
});
