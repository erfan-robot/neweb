import { Neweb } from "../packages/engine/packages/core/neweb.ts";
import { brokenApi } from "./fixtures/component-contracts/broken.component.ts";
import { values } from "./fixtures/component-contracts/configured.component.ts";
function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw Error(message);
}
Deno.test("constructor failure rejects startup, disconnects API, and releases registry", async()=>{
  const engine=new Neweb();
  const running=engine.startFromUrl(new URL("./fixtures/component-contracts/broken.scene.json",import.meta.url));
  let loaded=false;
  try {
    loaded=await engine.loaded;
    check(!loaded,"constructor exception must fail startup");
    const result=await running;
    check(result.errors?.length,"startup must report an error");
    check(!brokenApi.isConnected(),"component API must disconnect on failure");
    check(!engine.engines.has(engine.engineId),"failed engine registry must be released");
  } finally {if(loaded){await engine.shutDown();await running;}}
});
Deno.test("configured component can consume declared input event and signal without parameter defaults",async()=>{
  const engine=new Neweb();
  const running=engine.startFromUrl(new URL("./fixtures/component-contracts/configured.scene.json",import.meta.url));
  try{
    check(await engine.loaded,"configured scene should load");
    check(values.length===3&&values[0]===42&&values[1]==="ready"&&values[2]===undefined,"component reads actual configured values");
  } finally {await engine.shutDown();await running;}
  check(!engine.engines.has(engine.engineId),"successful shutdown releases registry");
});
