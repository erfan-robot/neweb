import type { ToolContextProps } from "@neweb/api";
import { onMount, createSignal, onCleanup } from "solid-js";
import { effect } from "solid-js/web";
import VConsole from "vconsole";

export default function NewebEditorVConsoleTool(params: ToolContextProps) {
  let vconsole: VConsole | undefined;
  const [visible, setVisible] = createSignal(false);

  onMount(() => {
    vconsole = new VConsole({
      theme: "dark",
      target: document.getElementById("code") as HTMLElement
    });
    vconsole?.show();
    /* vconsole.setSwitchPosition("bottom-right"); */
  });

  onCleanup(() => {
    vconsole?.destroy();
  });

  effect(() => {
    if (visible()) {
      vconsole?.show();
    } else {
      vconsole?.hide();
    }
  });

  if (params?.visible) {
    // setVisible(true);
  }

  return <></>;
}