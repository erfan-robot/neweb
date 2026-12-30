import { Component, event, input, signal } from "@neweb/api";
import type { IObservable } from "@neweb/api";
export let source:IObservable<number>|undefined;
export let sink:IObservable<number>|undefined;
export let syncA:IObservable<number>|undefined;
export let syncB:IObservable<number>|undefined;
export let readA:IObservable<number>|undefined;
export let readB:IObservable<number>|undefined;
export let signalSink:IObservable<void|null|undefined>|undefined;
function Links() {
  source=event("source",{data:0,scope:"entity"});
  sink=input("sink",{data:0,scope:"entity"});
  syncA=event("sync.a",{data:0,scope:"entity"});
  syncB=event("sync.b",{data:0,scope:"entity"});
  readA=event("read.a",{data:0,scope:"entity"});
  readB=event("read.b",{data:0,scope:"entity"});
  signalSink=signal("sink.signal",{scope:"entity"});
}
export default Component(Links,{name:"links"});
