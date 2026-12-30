import { Component } from "@neweb/api";
export class Broken {
  constructor() {throw Error("intentional constructor failure");}
}
export const brokenApi=Component(Broken,{name:"broken"});
export default brokenApi;
