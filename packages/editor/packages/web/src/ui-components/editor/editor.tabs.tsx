import type { JSX } from "solid-js";
import type { SolidToolArea } from "./../providers/solid/index.d.ts";
import { createSignal, Show, For, createEffect } from "solid-js";
import { AddToolPopup } from "./../popups/add.tool.tsx";
import { newebSolidApp } from "./../providers/solid/solid.context.ts";
import { NewebEditorAreaTabContent } from "./editor.tab.content.tsx";

export function NewebEditorAreaTabs({ area }: { area: () => SolidToolArea }) {
  const [activeTab, setActiveTab] = createSignal(
    area().activeTab ?? area().tabs[0]
  );
  const [activeRef, setActiveRef] = createSignal(
    area().activeTab?.tool?.ref.ref
  );
  const [open, setOpen] = createSignal<boolean>(false);

  // Tab-Wechsel
  const onTabChange = (tabId: number) => {
    const tab = area().tabs.find(t => t.id === tabId);
    if (tab && activeTab().id !== tab.id) {
      const [newebTool] = newebSolidApp.newebTool;
      newebTool().setActiveTab(tab.id, area().key);
    }
  };

  // Reaktiv auf Area-Tab-Änderung
  createEffect(() => {
    if (area().activeTab && area().activeTab.id !== activeTab()?.id) {
      setActiveTab(area().activeTab);
      setActiveRef(area().activeTab?.tool?.ref?.ref);
    }
  });

  return (
    <div class="neweb-editor-tabs relative w-full h-full flex flex-nowrap flex-col overflow-hidden max-h-full max-w-full">
      {/* Navbar-Tab-Header */}
      <div class="w-full flex gap-1 bg-base-200 h-[44px] absolute top-0 left-0 pt-1 px-1 flex-nowrap overflow-x-auto overflow-y-hidden align-middle justify-center">
        <div class="tabs tabs-lift gap-1 mb-0 flex-nowrap overflow-x-auto" role="tablist">
          <Show when={area().tabs.length > 0}>
            <For each={area().tabs}>
              {(tab) => (
                <label class={activeTab()?.id === tab.id ? "tab tab-active" : "tab"}>
                  <input
                    type="radio"
                    name={`tab-${area().key}`}
                    role="tab"
                    checked={activeTab()?.id === tab.id}
                    onClick={() => onTabChange(tab.id)}
                  />
                  {typeof tab.label === "string" ? <span class="text-nowrap filter grayscale">{tab.label}</span> : tab.label}
                </label>
              )}
            </For>
          </Show>
        </div>
        <div class="flex-1"></div>
        <div class="flex-none flex items-center">
          <AddToolPopup
            openSignal={[open, setOpen]}
            area={area()}
          />
        </div>
      </div>
      {/* Breadcrumb */}
      <div class="tab-content pt-[44px] border-0 w-full h-full flex flex-col flex-1">
        <Show when={area() && activeTab()}>
          <nav class="w-full px-4 py-2 bg-base-100 border-b flex items-center gap-2 text-sm font-medium sticky top-0 z-10">
            <span class="text-gray-500 text-nowrap truncate">{area().name}</span>
            <Show when={activeTab().tool}>
              <span class="text-gray-400 text-nowrap truncate">{activeTab().name}</span>
              <span class="text-gray-400 text-nowrap truncate">{activeTab().tool.id}</span>
            </Show>
          </nav>
        </Show>
        {/* Tab-Content */}
        <Show when={area() && activeTab()} fallback={<div>Select Tool for area {area().name}</div>}>
          <Show when={activeRef()} fallback={<div>Loading... {activeTab().tool.id}</div>}>
            <NewebEditorAreaTabContent>
              {() => activeRef() as JSX.Element}
            </NewebEditorAreaTabContent>
          </Show>
        </Show>
      </div>
    </div>
  );
}