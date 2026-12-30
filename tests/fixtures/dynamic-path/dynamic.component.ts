import { Component, createPath, inject } from "@neweb/api";
import type { NewebPath, NewebApp } from "@neweb";
export let path:NewebPath|undefined;
export let same:NewebPath|undefined;
export let app:NewebApp|undefined;
export default Component(()=>{app=inject("app");const params={name:"dynamic module",url:new URL("./data.ts",import.meta.url),type:"module" as const};path=createPath(params);same=createPath(params);},{name:"dynamic"});
