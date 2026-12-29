import type { ToolContextProps } from "@neweb/api";
import eruda from "eruda";
import { onMount, createSignal } from "solid-js";
import { effect } from "solid-js/web";
import { newebSolidApp } from "./../providers/solid/solid.context.ts"


function ErudaTool({ visible }: { visible: () => boolean }) {
  const [theme] = newebSolidApp.theme;
  let componentRef: HTMLDivElement | undefined;
  const container = <div class="w-full h-full neweb-editor-eruda" ref={componentRef} />;
  onMount(() => {
    const currentTheme = theme();
    if (componentRef) {
      eruda.init({
        container: componentRef,
        tool: ['console', 'elements', 'network'],
        autoScale: false,
        inline: true,
        useShadowDom: false,
        defaults: {
          transparency: 0.9,
          theme: currentTheme === "dark" ? "Dark" : "Light",
        }
      });
      if (visible()) {
        eruda.show();
      }
    }
  });

  effect(() => {
    if (visible()) {
      eruda.show();
    } else {
      eruda.hide();
    }
  });

  return (
    <div class="w-full h-full max-w-full max-h-full flex-1 overflow-hidden">
      <div class="w-full h-full position-relative neweb-editor">
        {container}
      </div>
    </div>
  );
}

const [visible, setVisible] = createSignal(false);
export default function NewebEditorErudaTool(params: ToolContextProps) {
  if (params.visible) {
    setVisible(true);
  }

  return visible() ? <ErudaTool visible={visible} /> : null;
}