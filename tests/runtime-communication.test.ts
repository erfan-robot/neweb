import { Neweb } from "../packages/engine/packages/core/neweb.ts";
import { NewebCommunicationResult } from "../packages/engine/packages/core/objects/communication.result.object.ts";
import * as fixture from "./fixtures/communication-contracts/communication.component.ts";
function check(condition:unknown,message:string):asserts condition{if(!condition)throw Error(message);}
async function bounded<T>(promise:Promise<T>):Promise<T>{
 let timer:ReturnType<typeof setTimeout>|undefined;
 try{return await Promise.race([promise,new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(Error("result did not settle")),300)})]);}
 finally{if(timer!==undefined)clearTimeout(timer);}
}
Deno.test("failed result settles for both pending and late observers without state overwrite",async()=>{
 const early=new NewebCommunicationResult("early");
 early.resultAction="callMethod";
 const pending=early.onComplete();
 early.errors=["failure"];early.stage="failed";
 check(early.stage==="failed","stage accessor must return failed");
 check((await bounded(pending)).error?.[0]==="failure","pending observer sees failure");
 check((await bounded(early.onComplete())).error?.[0]==="failure","late observer sees already settled failure");
 early.stage="completed";
 check(early.state==="failed","terminal result immutable");
 const late=new NewebCommunicationResult("late");
 late.resultAction="callMethod";late.errors=["late failure"];late.stage="failed";
 check((await bounded(late.onComplete())).error?.[0]==="late failure","failed before any observer settles rather than hanging");
});
Deno.test("local missing method returns failed correlated result including numeric sync zero",async()=>{
 const engine=new Neweb();
 const running=engine.startFromUrl(new URL("./fixtures/communication-contracts/communication.scene.json",import.meta.url));
 try{
  check(await engine.loaded,"communication fixture starts");
  const communication=fixture.communication;
  check(communication,"config exposes attached communication");
  const result=communication.emit({from:engine.engineId,to:engine.engineId,sync:0,command:{action:"callMethod",method:"missing::default@nope",params:null}});
  check(result!==undefined&&result.sync===0,"numeric sync zero must be preserved");
  const settled=await bounded(result.onComplete());
  check(result.state==="failed"&&settled.error?.length,"missing method result must be failed not completed");
  check(!communication.results.has(0),"settled request removed from registry");
 }finally{await engine.shutDown();await running;}
});
