import { Component, ChildComponent, inject, onReady, onDestroy } from "@neweb/api";
export const observations: Array<{selector: string;sceneCount: number;inputs: unknown[];events: unknown[];signals: boolean[]}> = [];
export const destroyed: string[] = [];
function observe() {
  const app = inject("app");
  const scene = inject("scene");
  const def = inject("componentDef");
  onReady(() => {
    observations.push({
      selector: def.selector,
      sceneCount: scene.components.size,
      inputs: [scene.inputs.get("scene.value")?.data, app.inputs.get("app.value")?.data, app.scene.inputs.get("thread.value")?.data],
      events: [scene.events.get("scene.event")?.data, app.events.get("app.event")?.data, app.scene.events.get("thread.event")?.data],
      signals: [scene.signals.has("scene.signal"), app.signals.has("app.signal"), app.scene.signals.has("thread.signal")],
    });
  });
  onDestroy(() => {destroyed.push(def.selector);});
}
ChildComponent(observe, {name:"secondary"});
export default Component(observe, {name:"scopecheck"});
