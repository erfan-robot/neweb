import type { ToolContextProps } from "@neweb/api";
import { onMount, createSignal, onCleanup } from "solid-js";
import { effect } from "solid-js/web";

export default function NewebEditorTerminalTool(params: ToolContextProps) {
  const [visible, setVisible] = createSignal(!!params.visible);


  return <div class="mockup-code hide-before rounded-none bg-base-300 w-full h-full">
    <pre data-prefix="$" class="text-base-content"><code>npm i neweb</code></pre>
  </div>;
}