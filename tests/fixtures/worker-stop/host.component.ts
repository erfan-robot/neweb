import { Component, inject, rpc } from "@neweb/api";
import type { NewebCommunication, NewebRrpc } from "@neweb";
export let communication: NewebCommunication | undefined;
export let defaultHandle: NewebRrpc | undefined;
export default Component(() => { communication = inject("config").communication; defaultHandle = rpc("stopaunique::default@who"); }, {name:"stophost"});
