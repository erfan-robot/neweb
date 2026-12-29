import type { NamespaceDef, ComponentSelectorString, ComponentSelectorChildren } from "./../../def/index.d.ts";

export type NewebComponentTypes =
  | "path" 
  | "scene" 
  | "input" 
  | "output" 
  | "signal" 
  | "component" 
  | "method" 
  | "resource" 
  | "spec" 
  | "resourceDefinition" 
  | "asset" 
  | "connection" 
  | "event" 
  | "tool";

const regex = /\s+/g;

export function newebNameParser(name: string): string {
  return name.replace(regex, "_").toLowerCase();
}

export function newebNameFromNamespace(name: string, namespace?: NamespaceDef, type?: NewebComponentTypes): string {
  if (!namespace) {
    return newebNameParser(name)
  }
  return `${newebNameParser(namespace.name)}${namespace.package ? `.${newebNameParser(namespace.package)}` : ""}.${newebNameParser(name)}`;
}

export function newebIsChildSelector(selector: ComponentSelectorString): boolean {
  return selector.includes("::select(");
}

const mainRegex = /^(.+?)::default$/;
const childRegex = /^(.+?)::select\((.+?)\)$/;

export function newebParentComponentNameFromSelector(selector: ComponentSelectorString): string {
  const mainMatch = selector.match(mainRegex);
  if (mainMatch) return mainMatch[1];

  const childMatch = selector.match(childRegex);
  if (childMatch) return childMatch[1];

  return selector;
}

export function newebChildComponentNameFromSelector(selector: ComponentSelectorChildren): string {
  const match = selector.match(childRegex);
  if (match) return match[2];
  return selector;
}