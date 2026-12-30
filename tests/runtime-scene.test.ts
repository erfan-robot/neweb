import { Neweb } from "../packages/engine/packages/core/neweb.ts";
import { observations, destroyed } from "./fixtures/scene-contracts/scope.component.ts";
function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw Error(message);
}
Deno.test("declared observables are registered in explicit scopes and two selectors survive teardown", async () => {
  const engine=new Neweb();
  const running=engine.startFromUrl(new URL("./fixtures/scene-contracts/scopes.scene.json",import.meta.url));
  try {
    check(await engine.loaded,"scene should load");
    check(observations.length===2, "both declared components should be ready");
    check(observations.every(x=>x.sceneCount===2), "state must retain both component selectors");
    check(new Set(observations.map(x=>x.selector)).size===2,"each component has its own selector");
    for(const obs of observations){
      check(JSON.stringify(obs.inputs)==="[11,22,33]","declared inputs must be present in their scopes");
      check(JSON.stringify(obs.events)==='["s","a","t"]',"declared events must be present in their scopes");
      check(obs.signals.every(Boolean),"declared signals must be present in their scopes");
    }
  } finally {await engine.shutDown();await running;}
  check(new Set(destroyed).size===2 && destroyed.length===2,"both distinct components must be destroyed exactly once");
});
Deno.test("missing child scene fails startup without leaking the engine registry",async()=>{
  const engine=new Neweb();
  const running=engine.startFromUrl(new URL("./fixtures/scene-contracts/missing-child.scene.json",import.meta.url));
  check(!await engine.loaded,"missing child scene cannot count as success");
  const result=await running;
  check(result.errors?.length,"failure must be reported");
  check(!engine.engines.has(engine.engineId),"failed engine should release its registry entry");
});
