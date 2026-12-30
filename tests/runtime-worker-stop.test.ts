import { Neweb } from "../packages/engine/packages/core/neweb.ts";
import type { NewebCommunication, SceneDef, WorkerStopEvent } from "@neweb";
import * as fixture from "./fixtures/worker-stop/host.component.ts";
function check(condition:unknown,message:string):asserts condition { if(!condition) throw Error(message); }
async function bounded<T>(promise:Promise<T>,ms=2000):Promise<T>{
  let timer: ReturnType<typeof setTimeout>|undefined;
  try { return await Promise.race([promise,new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(Error("worker stop deadline")),ms)})]); }
  finally { if(timer!==undefined) clearTimeout(timer); }
}
async function identity(comm:NewebCommunication,to:string){
  const result=comm.emit({from:comm.engineId,to,command:{action:"callMethod",method:"stopchild::default@who",params:42}});
  check(result,"identity request"); const receipt=await bounded(result.onComplete()); const value=receipt.data;
  check(!receipt.error&&value&&typeof value==="object"&&"threadId" in value&&typeof value.threadId==="string"&&"threadName" in value&&value.threadName===to&&"value" in value&&value.value===42,"real child identity");
  return value.threadId;
}
Deno.test("native child error fails only its pending RPC and notifies owner once",async()=>{
  const engine=new Neweb();const seen:WorkerStopEvent[]=[];let unsubscribed=0;
  const unsubscribe=engine.subscribeWorkerStop(()=>{unsubscribed++;});unsubscribe();
  engine.subscribeWorkerStop(()=>{throw Error("listener must not strand teardown");});
  engine.subscribeWorkerStop(event=>seen.push(event));
  const started=engine.startFromUrl(new URL("./fixtures/worker-stop/host.scene.json",import.meta.url));
  try{
    check(await bounded(engine.loaded,8000),"two child scenes loaded");const comm=fixture.communication;check(comm,"root communication");
    const a=await identity(comm,"stop-a");const b=await identity(comm,"stop-b");check(a!==b,"distinct native children");
    const handle=fixture.defaultHandle;check(handle,"public default RPC handle");
    check(await bounded(handle.call())===a&&await bounded(handle.call(undefined,{engineId:a}))===a,"default and exact UUID calls reach original worker");
    const malformed=comm.emit({from:comm.engineId,to:b,command:{action:"callMethod",method:"stopchild::default@malformed"}});check(malformed,"malformed fixture request");
    check((await bounded(malformed.onComplete())).data===true&&await identity(comm,"stop-b")===b,"malformed native messages cannot crash manager");
    const sibling=comm.emit({from:comm.engineId,to:b,command:{action:"callMethod",method:"stopchild::default@startSiblingWait",params:a}});check(sibling,"sibling request");
    check((await bounded(sibling.onComplete())).data===true,"sibling has installed pending request before crash");
    const pending=comm.emit({from:comm.engineId,to:"stop-a",sync:0,command:{action:"callMethod",method:"stopchild::default@wait"}});check(pending,"pending alias result");
    const crash=comm.emit({from:comm.engineId,to:a,command:{action:"callMethod",method:"stopchild::default@crash"}});check(crash,"crash result");
    const [r1,r2]=await bounded(Promise.all([pending.onComplete(),crash.onComplete()]));
    check(r1.error?.[0]?.includes("worker stopped (error)")&&r2.error?.[0]?.includes("worker stopped (error)"),"matching RPC failed from observed error, not timeout");
    check(seen.length===1&&seen[0].reason==="error"&&seen[0].threadName==="stop-a"&&seen[0].threadId===a,"one exact native error");
    check(unsubscribed===0,"unsubscribe worked");check(!comm.threads.has(a)&&!comm.remoteMethods[a as keyof typeof comm.remoteMethods],"removed dead identity and metadata");
    check(await identity(comm,"stop-b")===b,"unrelated sibling survives");
    const siblingReceipt=comm.emit({from:comm.engineId,to:b,command:{action:"callMethod",method:"stopchild::default@siblingReceipt"}});check(siblingReceipt,"sibling receipt request");
    const failure=(await bounded(siblingReceipt.onComplete())).data;
    check(failure&&typeof failure==="object"&&"error" in failure&&Array.isArray(failure.error)&&failure.error.some(x=>typeof x==="string"&&x.includes("worker stopped (error)")),"sibling pending targeted RPC failed from observed stop");
    check(await bounded(handle.call())===undefined&&await bounded(handle.call(undefined,{engineId:a}))===undefined,"dead default and explicit handles cannot resolve stale worker");
    const gone=comm.emit({from:comm.engineId,to:"stop-a",command:{action:"callMethod",method:"stopchild::default@who"}});check(gone,"stale alias result");
    check((await bounded(gone.onComplete())).error?.length,"stale alias cannot route");
    const path=comm.pathFactory.buildDynamic({name:"stopa",url:new URL("./fixtures/worker-stop/a.scene.json",import.meta.url)});
    const scene=await path.load<SceneDef>();check(scene,"recreate scene definition");
    check(await bounded(comm.loadSceneInThread(path,scene),8000),"stopped alias can mount again");
    const replacement=await identity(comm,"stop-a");check(replacement!==a&&replacement!==b,"remount receives fresh identity");
    check(await bounded(handle.call())===replacement&&await bounded(handle.call(undefined,{engineId:a}))===undefined,"default handle rebinds, exact dead UUID never binds replacement");
    const requested=comm.emit({from:comm.engineId,to:comm.threadManagerId,command:{action:"destroyThread",thread:b}});check(requested,"owned explicit request");check(!(await bounded(requested.onComplete())).error,"requested stop acknowledgment");
    check(seen.map(event=>event.reason).join(",")==="error,requested"&&seen[1].threadId===b&&seen[1].threadName==="stop-b","requested exact identity once");
    check(comm.results.size===0,"pending results cleared");
  }finally{await bounded(engine.shutDown());await bounded(started);}
  check([...seen].length===3&&seen[2].reason==="requested"&&seen[2].threadName==="stop-a"&&seen[2].threadId!==seen[0].threadId,"shutdown reports replacement but does not duplicate earlier stops");
});
Deno.test("requested shutdown reports each owned child once and a fresh engine has no stale observers",async()=>{
  const url=new URL("./fixtures/worker-stop/host.scene.json",import.meta.url);
  const old:WorkerStopEvent[]=[];const fresh:WorkerStopEvent[]=[];
  for(const events of [old,fresh]){
    const engine=new Neweb();engine.subscribeWorkerStop(event=>events.push(event));const started=engine.startFromUrl(url);
    try {
      check(await bounded(engine.loaded,8000),"child scenes loaded");
      const comm=fixture.communication;check(comm,"root communication");
      const a=await identity(comm,"stop-a");const b=await identity(comm,"stop-b");
      await bounded(engine.shutDown());await bounded(engine.shutDown());await bounded(started);
      check(events.length===2&&events.every(e=>e.reason==="requested")&&events.some(e=>e.threadId===a&&e.threadName==="stop-a")&&events.some(e=>e.threadId===b&&e.threadName==="stop-b"),"owned children requested exactly once");
      check(comm.results.size===0&&comm.threads.size===0,"root cleanup complete");
    }finally{await bounded(engine.shutDown());await bounded(started);}
  }
  check(old.length===2&&fresh.length===2&&old.every(a=>fresh.every(b=>a.threadId!==b.threadId)),"fresh mount distinct identities and no stale events");
});
