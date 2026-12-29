import type {
  Command,
  ResourceData,
  Runtime,
  ThreadConfig,
  NamespaceDef,
  UUIDDef
} from "./index.d.ts";

export type ComponentScope = "app" | "thread" | "scene" | "entity";
/**
 * provider: A component that provides data or functionality to other components.
 * ui: A component that is responsible for the user interface.
 * 
 * **Component Types:**
 * - `provider`: Provides data
 * - `consumer`: Consumes data
 * - `ui`: User interface
 * 
 * @example
 * ```ts
 * const c: ComponentType = "provider";
 * ```
 * 
 * ![Logo](https://example.com/logo.png)
 */
export type ComponentType = "provider" | "consumer" | "io" | "controller" | "monitor" | "auto" | "ui" | "blueprint";

export interface ComponentConfig {
  scope?: ComponentScope;
  runtime?: Runtime; // will overwrite the runtime of the component
  thread?: ThreadConfig;
}

export type ComponentEventDef = {
  name: string;
  data?: ResourceData;
  scope?: ComponentScope;
};

type CreateComponentName = string;
type CreateComponentNamespace = string;
type CreateComponentPackage = string;

export type ComponentSelector = `${| `${CreateComponentName}`
  | `${CreateComponentNamespace}.${CreateComponentName}`
  | `${CreateComponentNamespace}.${CreateComponentPackage}.${CreateComponentName}`
  }`;


export type ComponentSelectorMainEnding = "::default";
export type ComponentSelectorMainChildren = `::select(${ComponentSelector})`;

/**
 * @pattern ^([a-zA-Z_][\w]*|[a-zA-Z_][\w]*\.[a-zA-Z_][\w]*|[a-zA-Z_][\w]*\.[a-zA-Z_][\w]*\.[a-zA-Z_][\w]*)::default$
 */
export type ComponentSelectorMain = `${ComponentSelector}${ComponentSelectorMainEnding}`;
/**
 * @pattern ^([a-zA-Z_][\w]*|[a-zA-Z_][\w]*\.[a-zA-Z_][\w]*|[a-zA-Z_][\w]*\.[a-zA-Z_][\w]*\.[a-zA-Z_][\w]*)::select\(([a-zA-Z_][\w]*|[a-zA-Z_][\w]*\.[a-zA-Z_][\w]*|[a-zA-Z_][\w]*\.[a-zA-Z_][\w]*\.[a-zA-Z_][\w]*)\)$
 */
export type ComponentSelectorChildren = `${ComponentSelector}${ComponentSelectorMainChildren}`;

export type ComponentSelectorString = ComponentSelectorMain | ComponentSelectorChildren;
export interface CreateComponentBuilder {
  name: string;
  namespace?: NamespaceDef;
  child?: string;
}

export type ComponentBuilder = ComponentSelectorString | CreateComponentBuilder;

export interface ComponentDef {
  uid?: string | number | UUIDDef;
  component: ComponentBuilder;
  config?: ComponentConfig;
  type?: ComponentType;
  commands?: {
    [key in Command]?: ResourceData[];
  };
}
