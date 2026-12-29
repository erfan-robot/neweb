
import type { JSX } from "solid-js";
import type { BaseComponentType, LayoutTypeDef } from "@editor";
import { componentRegistry } from "./index.ts";
import { createComponent } from "solid-js";

// Hilfsfunktion: erkennt Layout
function isLayout(obj: any): obj is LayoutTypeDef {
  return obj && typeof obj === "object" && "name" in obj && ("components" in obj || "modal" in obj);
}

// Einzelne Komponente rendern
export function renderComponent(component: BaseComponentType): JSX.Element | null {
  const Comp = componentRegistry[component.type as keyof typeof componentRegistry];
  if (!Comp) return null;

  const props = {
    ...(component.props ?? {}),
    ...(Array.isArray((component as any).children)
      ? { children: (component as any).children.map(renderComponent) }
      : {}),
  };

  return createComponent(Comp as any, props);
}

// Layout rendern (ggf. mit Modal)
export function renderLayout(layout: LayoutTypeDef): JSX.Element | null {
  if (layout.modal) {
    const Modal = componentRegistry["modal"];
    if (!Modal) return null;
    return createComponent(Modal as any, {
      ...(layout.modal.props ?? {}),
      children: (layout.components ?? []).map(renderComponent),
    });
  }
  // Ohne Modal: einfach Komponenten rendern
  return <>{(layout.components ?? []).map(renderComponent)}</>;
}

// Entry Point: entscheidet, was gerendert wird
export function renderAny(obj: BaseComponentType | LayoutTypeDef): JSX.Element | null {
  if (isLayout(obj)) return renderLayout(obj);
  return renderComponent(obj);
}