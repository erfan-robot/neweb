import { Component, input, event, signal, onReady } from "@neweb/api";
export const values:unknown[]=[];
function Configured() {
  const i=input("configured.input");
  const e=event("configured.event");
  const s=signal("configured.signal");
  onReady(()=>{ values.push(i.data,e.data,s.data); });
}
export default Component(Configured,{name:"configured"});
