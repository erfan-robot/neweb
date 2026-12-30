import { Neweb } from "../packages/engine/packages/core/neweb.ts";
import {observations} from "./fixtures/uid-contracts/uid.component.ts";
function check(condition:unknown,message:string):asserts condition{if(!condition)throw Error(message);}
Deno.test("multiple UID waiters receive the actual initialized target exactly once",async()=>{
 const engine=new Neweb();
 const running=engine.startFromUrl(new URL("./fixtures/uid-contracts/uid.scene.json",import.meta.url));
 try{
  check(await engine.loaded,"UID scene must load");
  check(observations.length===2&&new Set(observations.map(x=>x.waiter)).size===2,"each waiter becomes ready exactly once");
  check(observations.every(x=>x.uid===0&&x.target==="target"&&x.version==="1.0.0"&&x.initialized),"waiters resolve actual UID target, populated metadata, after async init");
 }finally{await engine.shutDown();await running;}
 check(!engine.engines.has(engine.engineId),"registry cleaned");
});
