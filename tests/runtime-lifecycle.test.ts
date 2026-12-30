import {Neweb} from "../packages/engine/packages/core/neweb.ts";
import * as fixture from "./fixtures/lifecycle-contracts/lifecycle.component.ts";
function check(condition:unknown,message:string):asserts condition{if(!condition)throw Error(message);}
Deno.test("all app thread scene and repeated entity hooks dispose exactly once",async()=>{
 for(let iteration=0;iteration<2;iteration++){
  fixture.calls.length=0;fixture.emitters.length=0;const engine=new Neweb();const started=engine.startFromUrl(new URL("./fixtures/lifecycle-contracts/lifecycle.scene.json",import.meta.url));
  check(await engine.loaded,"lifecycle starts");check(fixture.calls.filter(x=>x.startsWith('init:')).length===5&&fixture.calls.filter(x=>x.startsWith('ready:')).length===5,"five component constructors and ready hooks");
  fixture.emitters[0](1);check(fixture.calls.filter(x=>x.startsWith('event:')).length===5,"all consumers active");await engine.shutDown();await started;
  const destroyed=fixture.calls.filter(x=>x.startsWith('destroy:')).sort();check(destroyed.join(',')==='destroy:app,destroy:entity,destroy:entity,destroy:scene,destroy:thread',"all scopes disposed exactly once: "+destroyed.join(','));
  fixture.emitters[0](2);check(fixture.calls.filter(x=>x.startsWith('event:')).length===5,"retained observable no longer notifies");check(!engine.engines.has(engine.engineId),"registry removed");
 }
});
Deno.test("missing component path and duplicate zero entity UID fail without partial scene",async()=>{
 for(const name of ['missing','duplicate']){fixture.calls.length=0;const engine=new Neweb();const started=engine.startFromUrl(new URL(`./fixtures/lifecycle-contracts/${name}.scene.json`,import.meta.url));const loaded=await engine.loaded;if(loaded)await engine.shutDown();const result=await started;check(!loaded&&result.errors?.length&&!engine.engines.has(engine.engineId)&&fixture.calls.length===0,`${name} must fail with no component startup`);}
});
