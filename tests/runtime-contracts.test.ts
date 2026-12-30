import {
  createPathMap, newebRuntimeDetection, Logger, Observable
} from "../packages/engine/packages/core/index.ts";
import type { SceneDefParent } from "../packages/engine/packages/def/index.ts";

function eq(actual: unknown, expected: unknown) {
  if (actual !== expected) throw Error(`expected ${expected}, got ${actual}`);
}

const scene: SceneDefParent = {type:"parent",version:"1.0.0",name:"contracts"};
const url = new URL("file:///workspace/scenes/room.scene.json");
Deno.test("scene path resolution accepts no optional paths or bases", () => {
  eq(createPathMap(url, scene).size, 0);
  const map = createPathMap(url,{...scene,paths:[{name:"hero",href:"hero.component.ts"}]});
  eq(map.get("component")?.get("hero")?.href, "file:///workspace/scenes/hero.component.ts");
});
Deno.test("inferred component type uses configured base while absolute URLs are preserved", () => {
  const map=createPathMap(url,{...scene,base:{component:"../actors/"},paths:[
    {name:"hero",href:"hero.component.ts"},
    {name:"npc",href:"nested/npc.component.ts",type:"component"},
    {name:"absolute",href:"https://example.invalid/hero.component.ts",type:"component"},
  ]});
  eq(map.get("component")?.get("hero")?.href,"file:///workspace/actors/hero.component.ts");
  eq(map.get("component")?.get("npc")?.href,"file:///workspace/actors/nested/npc.component.ts");
  eq(map.get("component")?.get("absolute")?.href,"https://example.invalid/hero.component.ts");
});
Deno.test("running on Deno does not require an optional maintained runtime key", () => {
  eq(newebRuntimeDetection(),"deno");
});
Deno.test("observable created with primitive data dispatches without an object spec", () => {
  const obs = new Observable(1,"value",new Logger({id:1,objectName:"contract",url:import.meta.url}),0,"input");
  let value=0;
  obs.addListener(v=>{value=v;});
  obs.emit(7);
  eq(value,7);
});
