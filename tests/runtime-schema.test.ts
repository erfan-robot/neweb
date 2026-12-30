import { Neweb } from "../packages/engine/packages/core/neweb.ts";
import * as fixture from "./fixtures/schema-contracts/schema.component.ts";
function check(condition:unknown,message:string):asserts condition{if(!condition)throw Error(message);}
Deno.test("resource schema rejects invalid update before mutation and notifies two consumers once",async()=>{
 fixture.consumers.length=0;const engine=new Neweb();const started=engine.startFromUrl(new URL("./fixtures/schema-contracts/schema.scene.json",import.meta.url));
 try{check(await engine.loaded,"schema scene starts");const[a,b]=fixture.consumers;check(a&&b&&a===b,"both consumers share scene resource");const seen:unknown[][]=[[],[]];a.observable.addListener(v=>seen[0].push(v));b.observable.addListener(v=>seen[1].push(v));let rejected=false;try{a.update({size:99,label:"bad"})}catch{rejected=true}
 check(rejected&&JSON.stringify(a.observable.data)==='{"size":3,"label":"old"}'&&seen.every(x=>x.length===0),"invalid update leaves accepted value and listeners unchanged");
 a.update({size:4,label:"new"});check(seen.every(x=>JSON.stringify(x)==='[{"size":4,"label":"new"}]')&&JSON.stringify(a.mainResource?.data)==='{"size":4,"label":"new"}',"valid update is persisted and observed exactly once per consumer");
 }finally{await engine.shutDown();await started;}
});
