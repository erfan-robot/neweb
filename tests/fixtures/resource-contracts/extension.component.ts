import {Component,onReady} from "@neweb/api";
export let ready=false;
export default Component(()=>onReady(()=>{ready=true;}),{name:"extension"});
