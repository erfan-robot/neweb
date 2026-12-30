import { Neweb } from "../packages/engine/packages/core/neweb.ts";
import * as fixture from "./fixtures/tool-contracts/tool.component.ts";
function check(condition:unknown,message:string):asserts condition{if(!condition)throw Error(message);}
Deno.test("registered UI component creates renders and unmounts through a framework adapter once",async()=>{
 const engine=new Neweb();const started=engine.startFromUrl(new URL("./fixtures/tool-contracts/tool.scene.json",import.meta.url));
 try{
  check(await engine.loaded,"tool scene loads");const tool=fixture.tool;check(tool,"tool injection");
  const calls:string[]=[];const registry=tool.componentFactory;
  registry.registerUiComponent({name:"panel"},{createFn:props=>({size:props.size}),create:props=>({ref:{size:props.size}}),update:()=>{}});
  check(registry.uiComponentMap.has("panel::default"),"UI registry contains actual registered manager");
  tool.uiComponentManager.set("default",{framework:"default",create:(fn,props)=>{calls.push("create");return {ref:fn(props??{})}},render:(ref,props)=>{calls.push("render");return {...ref,ref:{size:props?.size}}},onMount:()=>{calls.push("mount");return undefined},onUnmount:()=>{calls.push("unmount")}});
  const ui=tool.uiComponentFactory.buildUiComponent("panel::default",tool.app.scene,tool.app.entity);
  const initial=await ui.build({props:{size:"small"},overwriteContext:true});
  check(initial!==undefined&&calls.join(",")==="create,mount","first build actually creates and mounts");
  const updated=await ui.build({props:{size:"large"},overwriteContext:true,rerender:true});
  check(updated&&calls.join(",")==="create,mount,render","rerender does not remount");
  check(await ui.destroy(),"first destroy returns true");check(await ui.destroy(),"second destroy idempotent");
  check(calls.join(",")==="create,mount,render,unmount"&&ui.ref()===undefined,"unmounted once and reference cleared");
 }finally{await engine.shutDown();await started;}
});
Deno.test("UI child references preserve zero UID and register later children",async()=>{
 const engine=new Neweb();const started=engine.startFromUrl(new URL("./fixtures/tool-contracts/tool.scene.json",import.meta.url));
 try{
  check(await engine.loaded,"tool scene loads");const tool=fixture.tool;check(tool,"tool injection");
  const parent=tool.uiComponentFactory.buildUiComponent("parent::default",tool.app.scene,tool.app.entity);
  const first={uid:0,ref:"a"};const second={uid:2,ref:"b"};parent.addChildrenRefs([first,second]);
  check(parent.childrenRefsUidMap?.get(0)===first&&parent.childrenRefsUidMap?.get(2)===second,"index includes zero and later child");
  check(parent.childrenRefsHelper?.join(",")==="a,b","child helper synchronized");
  tool.componentFactory.registerUiComponent({name:"child"},{createFn:()=>"c",create:()=>({ref:"c"}),update:()=>{}});
  parent.addChild("child::default",3);check(parent.childrenRefsUidMap?.get(3)?.ref==="c","registered child created without placeholder");
 }finally{await engine.shutDown();await started;}
});
