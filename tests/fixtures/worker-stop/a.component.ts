import { Component, inject, registerMethod } from "@neweb/api";
import type { NewebCommunication } from "@neweb";
let communication: NewebCommunication | undefined;
registerMethod(() => communication?.engineId, {name:"who"});
export default Component(() => { communication=inject("config").communication; }, {name:"stopaunique"});
