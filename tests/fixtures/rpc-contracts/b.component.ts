import { Component, registerMethod } from "@neweb/api";
registerMethod(()=>"b",{name:"other"});
export default Component(()=>{}, {name:"b"});
