import { Neweb } from "../packages/engine/packages/core/neweb.ts";
import * as fixture from "./fixtures/dynamic-path/dynamic.component.ts";
function check(condition:unknown,message:string):asserts condition{if(!condition)throw Error(message);}
Deno.test("component API creates and deduplicates a real loadable module path",async()=>{
 const engine=new Neweb();const started=engine.startFromUrl(new URL("./fixtures/dynamic-path/dynamic.scene.json",import.meta.url));
 try{
  check(await engine.loaded,"dynamic scene loads");const path=fixture.path;const app=fixture.app;check(path&&app,"API returned real path and app");
  check(path===fixture.same&&app.pathMap.get("dynamic_module")===path&&app.pathUrlMap.get(path.href)===path,"deduplicated path registered by name and URL");
  check(path.type==="module"&&(await path.load<{value:number}>())?.value===42,"module loads expected export");
 }finally{await engine.shutDown();await started;}
});
