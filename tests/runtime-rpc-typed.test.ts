import { Neweb } from "../packages/engine/packages/core/neweb.ts";
import * as fixture from "./fixtures/rpc-typed-contracts/typed.component.ts";
function check(condition:unknown,message:string):asserts condition{if(!condition)throw Error(message);}
Deno.test("typed RPC rejects invalid payload before handler and accepts zero",async()=>{
 const engine=new Neweb();const started=engine.startFromUrl(new URL("./fixtures/rpc-typed-contracts/typed.scene.json",import.meta.url));
 try{
  check(await engine.loaded,"typed scene loads");const tool=fixture.tool;check(tool,"tool injection");
  const invalid=tool.communication.emit({from:engine.engineId,to:engine.engineId,sync:0,command:{action:"callMethod",method:"typed::default@increment",params:"wrong"}});check(invalid,"invalid correlated request exists");
  const result=await invalid.onComplete();check(result.error?.length&&invalid.stage==="failed"&&fixture.executions===0,"typed input rejected before handler");
  check(await tool.call({component:"typed",method:"increment"},0)===1,"valid zero passed to typed handler");check(Number(fixture.executions)===1,"one actual handler execution");
 }finally{await engine.shutDown();await started;}
});
