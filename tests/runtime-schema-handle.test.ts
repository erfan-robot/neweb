import { Neweb } from "../packages/engine/packages/core/neweb.ts";
import type { TypedResourceHandle } from "@neweb";
import * as fixture from "./fixtures/schema-contracts/schema.component.ts";
function check(condition:unknown,message:string):asserts condition{if(!condition)throw Error(message);}
type Settings={size:number,label:string};
function accepts(value:unknown):value is Settings{return typeof value==='object'&&value!==null&&'size' in value&&typeof value.size==='number'&&'label' in value&&typeof value.label==='string';}
Deno.test("typed resource handle has stable identity, ordered revisions and disposal",async()=>{
 let key:string|undefined;
 for(let iteration=0;iteration<2;iteration++){
  fixture.consumers.length=0;const engine=new Neweb();const started=engine.startFromUrl(new URL("./fixtures/schema-contracts/schema.scene.json",import.meta.url));let handle:TypedResourceHandle<Settings>|undefined;
  try{check(await engine.loaded,"schema runtime loads");const[a,b]=fixture.consumers;check(a&&b,"two consumers");handle=a.typed(accepts);const other=b.typed(accepts);if(key===undefined)key=handle.key;else check(handle.key===key,"stable key across runtime instances");check(handle.key===other.key&&handle.read().size===3,"identical scoped handle and initial state");
   const first=handle.read();first.size=99;check(handle.read().size===3,"read snapshot cannot mutate accepted state");
   const eventsA:number[]=[],eventsB:number[]=[];const initial=handle.revision;handle.subscribe((value,rev)=>{check(value.size===4||value.size===5,"typed update");eventsA.push(rev)});other.subscribe((_v,rev)=>eventsB.push(rev));
   handle.update({size:4,label:'a'});handle.update({size:5,label:'b'});check(eventsA.join(',')===`${initial+1},${initial+2}`&&eventsB.join(',')===eventsA.join(','),"both consumers see identical ordered revisions");
   other.dispose();let rejected=false;try{other.read()}catch{rejected=true}check(rejected,"disposed handle fails explicitly");
  }finally{await engine.shutDown();await started;}
  let stale=false;try{handle?.read()}catch{stale=true}check(stale,"shutdown invalidates retained handle");
 }
});
