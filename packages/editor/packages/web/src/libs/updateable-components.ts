import type { ToolContextProps, UiComponentRef, NewebUiComponentManager } from "@neweb/api";
import type { JSX } from "solid-js";
import { createSignal } from "solid-js";
import { createDynamic } from "solid-js/web";

// Der Manager für updatebare Solid-Komponenten
export function createSolidUiComponentManager(
  Component: (props: ToolContextProps) => JSX.Element
): NewebUiComponentManager<ToolContextProps, JSX.Element> {
  let setProps: ((props: ToolContextProps) => void) | undefined;
  let ref: UiComponentRef<JSX.Element> | undefined;

  return {
    createFn: Component,
    create(initialProps: ToolContextProps) {
      const [props, _setProps] = createSignal(initialProps);
      setProps = _setProps;

      // Das JSX-Element direkt erzeugen
      const updatableElement = createDynamic(() => Component, props());

      ref = {
        ref: updatableElement,
      };
      return ref;
    },
    update(newProps: ToolContextProps) {
      setProps?.(newProps);
    },
  };
}