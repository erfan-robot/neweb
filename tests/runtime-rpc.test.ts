import { Neweb } from "../packages/engine/packages/core/neweb.ts";
import * as fixture from "./fixtures/rpc-contracts/a.component.ts";
function check(condition:unknown,message:string):asserts condition{if(!condition)throw Error(message);}
Deno.test("RPC registry keeps methods within the component that declared them",async()=>{
 const engine=new Neweb();const started=engine.startFromUrl(new URL("./fixtures/rpc-contracts/rpc.scene.json",import.meta.url));
 try{
  check(await engine.loaded,"RPC scene loads");const tool=fixture.tool;check(tool,"tool injection");
  const prefix=engine.engineId+"##";const keys=[...tool.localMethods.keys()].map(x=>x.slice(prefix.length)).sort();
  check(keys.join(",")==="a::default@echo,a::default@later,b::default@other","methods are not leaked across components: "+keys.join(","));
 }finally{await engine.shutDown();await started;}
});
Deno.test("RPC local tool and correlated calls preserve payloads and await promise results",async()=>{
 const engine=new Neweb();const started=engine.startFromUrl(new URL("./fixtures/rpc-contracts/rpc.scene.json",import.meta.url));
 try{
  check(await engine.loaded,"RPC scene loads");const tool=fixture.tool;check(tool,"tool injection");
  const payload={n:0};check(await tool.call({component:"a",method:"echo"},payload)===payload,"tool calls pass actual payload");
  check(await fixture.callable?.call(payload)===payload,"configured RPC call passes payload, not routing config");
  const result=tool.communication.emit({from:engine.engineId,to:engine.engineId,sync:0,command:{action:"callMethod",method:"a::default@later",params:payload}});
  check(result!==undefined,"correlated call exists");const data=await result.onComplete();check(result.state==="completed"&&data.data===payload,"regular promise-returning handler resolves before result publication");
 }finally{await engine.shutDown();await started;}
});
