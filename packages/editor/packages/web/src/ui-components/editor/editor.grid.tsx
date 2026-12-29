import { Resizable, ResizableHandle, ResizablePanel } from "@/components/ui/resizable.tsx";
import { createEffect, createSignal, Show } from "solid-js";
import { NewebEditorAreaTabs } from "./editor.tabs.tsx";
import { newebSolidApp } from "./../providers/solid/solid.context.ts";


export function NewebEditorTabsGrid() {
  const [areas] = newebSolidApp.areas;
  const [newebTool] = newebSolidApp.newebTool;

  // Signals für jede Area
  const [generalArea, setGeneralArea] = createSignal(areas()?.general);
  const [mainArea, setMainArea] = createSignal(areas()?.main);
  const [mainDetailArea, setMainDetailArea] = createSignal(areas()?.mainDetail);
  const [selectArea, setSelectArea] = createSignal(areas()?.select);
  const [previewArea, setPreviewArea] = createSignal<string>("");

  // Effekt: Wenn sich areas() ändert, aktualisiere die einzelnen Area-Signale
  createEffect(() => {
    const a = areas();
    if (a?.general !== generalArea()) {
      newebTool()?.logger.log(`General area changed: ${generalArea()?.name} from ${previewArea()} -> ${a?.general?.activeTab?.name}`, a.general);
      setGeneralArea(() => a?.general);
      setPreviewArea(() => generalArea().name);
    }
    if (a?.main !== mainArea()) {
      newebTool()?.logger.log(`Main area changed: ${mainArea()?.name} from ${previewArea()} -> ${a?.main?.activeTab?.name}`, a.main);
      setMainArea(() => a?.main);
      setPreviewArea(() => mainArea().name);
    }
    if (a?.mainDetail !== mainDetailArea()) {
      newebTool()?.logger.log(`Main Detail area changed: ${mainDetailArea()?.name} from ${previewArea()} -> ${a?.mainDetail?.activeTab?.name}`, a.mainDetail);
      setMainDetailArea(() => a?.mainDetail);
      setPreviewArea(() => mainDetailArea().name);
    }
    if (a?.select !== selectArea()) {
      newebTool()?.logger.log(`Select area changed: ${selectArea()?.name} from ${previewArea()} -> ${a?.select?.activeTab?.name}`, a.select);
      setSelectArea(() => a?.select);
      setPreviewArea(() => selectArea().name);
    }
  });

  return (
    <Show when={areas()}>
      <Resizable class="w-full h-full bg-base-100">
        {/* Links */}
        <ResizablePanel initialSize={0.25} minSize={0.1} maxSize={0.5} class="overflow-hidden">
          <NewebEditorAreaTabs area={generalArea} />
        </ResizablePanel>
        <ResizableHandle class="bg-base-300 hover:bg-accent transition-colors w-0.5 cursor-col-resize rounded" />
        {/* Mitte */}
        <ResizablePanel initialSize={0.75} minSize={0.3} maxSize={0.8} class="overflow-hidden">
          <Resizable orientation="vertical">
            {/* Oben */}
            <ResizablePanel initialSize={0.5} minSize={0.2} maxSize={0.8} class="overflow-hidden">
              <NewebEditorAreaTabs area={mainArea} />
            </ResizablePanel>
            <ResizableHandle class="horizontal-resizable-handle flex items-center justify-center bg-base-300 hover:bg-accent transition-colors cursor-col-resize rounded" />
            {/* Unten */}
            <ResizablePanel initialSize={0.5} minSize={0.2} maxSize={0.8} class="overflow-hidden">
              <NewebEditorAreaTabs area={mainDetailArea} />
            </ResizablePanel>
          </Resizable>
        </ResizablePanel>
        <ResizableHandle class="bg-base-300 hover:bg-accent transition-colors w-0.5 cursor-col-resize rounded" />
        {/* Rechts */}
        <ResizablePanel initialSize={0.25} minSize={0.1} maxSize={0.5} class="overflow-hidden">
          <NewebEditorAreaTabs area={selectArea} />
        </ResizablePanel>
      </Resizable>
    </Show>
  );
}