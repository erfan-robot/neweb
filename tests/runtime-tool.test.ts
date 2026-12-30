import { Neweb } from "../packages/engine/packages/core/neweb.ts";
import type { NewbeToolInterface, ToolContextProps, ToolContextSelectedItem } from "@neweb";
import * as fixture from "./fixtures/tool-contracts/tool.component.ts";
function check(condition:unknown,message:string):asserts condition{if(!condition)throw Error(message);}
Deno.test("tool tabs ignore invalid selection while real tabs switch visible managers",async()=>{
 const engine=new Neweb();const started=engine.startFromUrl(new URL("./fixtures/tool-contracts/tool.scene.json",import.meta.url));
 try{
  check(await engine.loaded,"tool scene loads");const tool=fixture.tool;check(tool,"tool injection");
  const area=tool.defaultAreasHelper.general;check(area.activeTab===null,"empty area");
  tool.setActiveTab(123,area.key);tool.setActiveTab(123,"main-999999");
  const effects:string[]=[];
  function manager(id:number):NewbeToolInterface {return {id,name:`Tool ${id}`,framework:"solid",areas:["general"],manager:{createFn:()=>id,create:(_props:ToolContextProps)=>{effects.push(`create:${id}`);return {ref:id}},update:(props:ToolContextProps)=>effects.push(`update:${id}:${props.visible===false?'hidden':'visible'}`)}}}
  tool.addTool(manager(1));tool.addTool(manager(2));tool.addToolInArea(area.key,2);
  check(area.tabs.length===2,"two real tabs registered");const first=area.tabs[0];tool.setActiveTab(first.id,area.key);
  check(area.activeTool?.id===1&&effects.includes("update:2:hidden")&&effects.includes("update:1:visible"),"active state and hide/show callbacks agree");
 }finally{await engine.shutDown();await started;}
});
Deno.test("tool focus state is available when listeners receive change",async()=>{
 const engine=new Neweb();const started=engine.startFromUrl(new URL("./fixtures/tool-contracts/tool.scene.json",import.meta.url));
 try{
  check(await engine.loaded,"tool scene loads");const tool=fixture.tool;check(tool,"tool injection");
  check(tool.focusedItem===null,"initial focus empty");
  const item:ToolContextSelectedItem={id:1,name:"scene",type:"scene",data:{},engineId:engine.engineId};let seen=false;
  tool.toolContextUpdate.addListener(event=>{if(event.event==='focusUpdate')seen=tool.focusedItem===item});tool.focusedItem=item;
  check(seen,"listener must observe already updated focus");
 }finally{await engine.shutDown();await started;}
});

Deno.test("tool component selectors list UI managers and metadata without requiring populated categories",async()=>{
 const engine=new Neweb();const started=engine.startFromUrl(new URL("./fixtures/tool-contracts/tool.scene.json",import.meta.url));
 try{
  check(await engine.loaded,"tool scene loads");const tool=fixture.tool;check(tool,"tool injection");
  check(tool.getComponentSelectors("ui").length===0,"empty UI registry is safe");
  check(tool.getComponentSelectors("blueprint").length===0,"empty metadata category is safe");
  check(tool.getComponentSelectors("auto").includes("toolcheck::default"),"registered automatic component is visible");
  tool.componentFactory.registerUiComponent({name:"panel"},{createFn:()=>"panel",create:()=>({ref:"panel"}),update:()=>{}});
  check(tool.getComponentSelectors("ui").includes("panel::default"),"registered UI manager is visible");
  check(!tool.componentDictionaryByType.get("ui")?.has("panel::default"),"UI manager is not incorrectly stored as metadata");
 }finally{await engine.shutDown();await started;}
});
