import type {  NamespaceDef, ScopeDef, UUIDDef } from "./index.d.ts";

export type UiComponentFrameworkFileEndings = `${| ".ts"
  | ".ts.js"
  | ".js"
  | ".tsx"
  | ".jsx"
  | ".tsx.js"
  | ".jsx.js"
  | ".vue"
  | ".native"
  | ".astro"
  | ".svelte"
  | ".razor"
  | ".aspx"
  | ".hbs"
  }`;

export type UiComponentFrameworks = "custom" | "react" | "react.native" | "vue" | "angular" | "svelte" | "preact" | "lit" | "jquery" | "ember" | "backbone" | "solid" | "inferno" | "mithril" | "stencil";
export type UiComponentFrameworkEndings = `${UiComponentFrameworks}${UiComponentFrameworkFileEndings}`;

export type UiComponentFrameworksOptions = {
  framework: UiComponentFrameworks | {
    name: string;
  };
  endings: UiComponentFrameworkFileEndings;
};

export type UiComponentConnectionSignal = `on:${string}`;
export type UiComponentConnectionEvent = `event:${string}`;
export type UiComponentConnectionInput = `input:${string}`;
export type UiComponentConnectionAction = `action:${string}`;

export type UiComponentConnectionTarget = UiComponentConnectionSignal | UiComponentConnectionEvent | UiComponentConnectionInput | UiComponentConnectionAction;

export interface UiComponentConnection {
  uid?: string | number | UUIDDef;
  name?: string;
  namespace?: NamespaceDef;
  bind: {
    scope: ScopeDef;
    name: string;
    namespace?: NamespaceDef;
    target: UiComponentConnectionTarget;
  };
}