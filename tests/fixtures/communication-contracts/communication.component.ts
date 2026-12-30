import { Component, inject } from "@neweb/api";
import type { NewebCommunication } from "@neweb";
export let communication: NewebCommunication|undefined;
export default Component(()=>{communication=inject("config").communication;},{name:"communicationcheck"});
