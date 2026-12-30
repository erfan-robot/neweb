import { Neweb } from "../packages/engine/packages/core/neweb.ts";
import { values } from "./fixtures/resource-contracts/resources.component.ts";
import * as extension from "./fixtures/resource-contracts/extension.component.ts";
function check(condition:unknown,message:string):asserts condition{if(!condition)throw Error(message);}
Deno.test("inline resources and component resource defaults survive configured scopes and updates",async()=>{
 const engine=new Neweb();
 const running=engine.startFromUrl(new URL("./fixtures/resource-contracts/resources.scene.json",import.meta.url));
 try{
  check(await engine.loaded,"resource scene must load");
  check(JSON.stringify(values)==="[17,5,17,7,7,null,null,23]","main/id/scoped defaults and observable updates must be consistent");
 }finally{await engine.shutDown();await running;}
 check(!engine.engines.has(engine.engineId),"registry cleaned");
});
Deno.test("file extension modifier preserves actual component URL during loading",async()=>{
 const engine=new Neweb();
 const running=engine.startFromUrl(new URL("./fixtures/resource-contracts/extension.scene.json",import.meta.url));
 try{check(await engine.loaded&&extension.ready,"configured extension must resolve existing ts component and start");}
 finally{await engine.shutDown();await running;}
});
