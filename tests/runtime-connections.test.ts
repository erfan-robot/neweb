import { Neweb } from "../packages/engine/packages/core/neweb.ts";
import * as links from "./fixtures/connection-contracts/links.component.ts";
function check(condition: unknown, message: string): asserts condition {
  if(!condition)throw Error(message);
}
Deno.test("schema from/to wire entity read write sync connections and detach on shutdown",async()=>{
 const engine=new Neweb();
 const running=engine.startFromUrl(new URL("./fixtures/connection-contracts/links.scene.json",import.meta.url));
 const writes:number[]=[];const a:number[]=[];const b:number[]=[];const reads:number[]=[];const readTargets:number[]=[];let signals=0;
 try{
  check(await engine.loaded,"schema connection scene must load");
  const {source,sink,syncA,syncB,readA,readB,signalSink}=links;
  check(source&&sink&&syncA&&syncB&&readA&&readB&&signalSink,"all observable endpoints must be created");
  sink.addListener(x=>writes.push(x)); syncA.addListener(x=>a.push(x));syncB.addListener(x=>b.push(x));readA.addListener(x=>reads.push(x));readB.addListener(x=>readTargets.push(x));signalSink.addListener(()=>{signals++;});
  source.emit(8);source.emit(8);
  check(JSON.stringify(writes)==="[8,8]"&&sink.data===8,"write stream delivers repeated data and updates input");
  check(signals===2,"signal endpoint receives payloadless occurrences");
  syncA.emit(7);syncA.emit(7);syncB.emit(9);
  check(JSON.stringify(a)==="[7,7,9]"&&JSON.stringify(b)==="[7,7,9]","sync stream delivers repeated values exactly once without echo");
  readB.emit(11);readB.emit(11);readA.emit(13);
  check(JSON.stringify(reads)==="[11,11,13]"&&JSON.stringify(readTargets)==="[11,11]","read stream receives both repeated occurrences without forwarding in reverse");
 }finally{await engine.shutDown();await running;}
 links.source?.emit(99);links.syncA?.emit(99);links.readB?.emit(99);
 check(JSON.stringify(writes)==="[8,8]"&&signals===2,"write/signal bridges must detach after shutdown");
 check(JSON.stringify(b)==="[7,7,9]"&&JSON.stringify(reads)==="[11,11,13]","sync/read bridges must detach after shutdown");
 check(!engine.engines.has(engine.engineId),"registry cleaned");
});
