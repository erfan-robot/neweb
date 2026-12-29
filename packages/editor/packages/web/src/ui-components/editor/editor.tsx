import type { ToolContextSelectedItem } from "@neweb/api";
import type {
  ToolContextUpdateEvent,
  SolidToolAreas,
  NewebToolContext,
  SolidToolRef,
  SolidToolComponent,
  SolidToolTabItem,
  SolidToolArea
} from "./../providers/solid/index.d.ts";
import { effect, ErrorBoundary, render } from "solid-js/web";
import { createSignal, Show, onMount, onCleanup } from "solid-js";
import { NewebEditorTabsGrid } from "./editor.grid.tsx";
import { setNewebSolidApp, newebSolidApp } from "./../providers/solid/solid.context.ts";
import EditorTopNavigation from "./editor.top.navigation.tsx";

function WaitingForTool() {
  return <div class="w-full h-full flex items-center justify-center">Connecting with Neweb...</div>;
}

onMount(() => {
  setNewebSolidApp({
    newebTool: createSignal<NewebToolContext>(),
    tools: createSignal<Record<string, SolidToolComponent>>(),
    activeTools: createSignal<Record<string, SolidToolRef>>(),
    areas: createSignal<SolidToolAreas>(),
    tabs: createSignal<Record<string, SolidToolTabItem>>(),
    theme: createSignal<"light" | "dark">("dark"),
    focusedItem: createSignal<ToolContextSelectedItem | null>()
  });
});

onCleanup(() => {
  setNewebSolidApp({
    newebTool: createSignal<NewebToolContext>(),
    tools: createSignal<Record<string, SolidToolComponent>>(),
    activeTools: createSignal<Record<string, SolidToolRef>>(),
    areas: createSignal<SolidToolAreas>(),
    tabs: createSignal<Record<string, SolidToolTabItem>>(),
    theme: createSignal<"light" | "dark">("dark"),
    focusedItem: createSignal<ToolContextSelectedItem | null>()
  });
});

function NewebEditor({ tool }: { tool: NewebToolContext }) {
  const [newebTool, setNewebTool] = newebSolidApp.newebTool;
  const [, setTheme] = newebSolidApp.theme;
  const [, setAreas] = newebSolidApp.areas;
  const [, setFocusedItem] = newebSolidApp.focusedItem;
  setAreas(tool.defaultAreasHelper as SolidToolAreas);
  setNewebTool(tool);

  const listener = (event: ToolContextUpdateEvent) => {
    setNewebTool(event.context);
    switch (event.event) {
      case "areaUpdate":
        setAreas((prev) => {
          newebTool()?.logger.log("Updating areas:", prev, event.context.defaultAreasHelper);
          const { area } = event.params as { area: SolidToolArea };
          if (area) {
            return { ...prev, [area.type]: { ...area } } as SolidToolAreas;
          }
          return { ...prev, ...event.context.defaultAreasHelper } as SolidToolAreas;
        });
        break;
      case "focusUpdate":
        setFocusedItem(event.params as ToolContextSelectedItem);
        break;
      default:
        // Handle default event
        break;
    }
  };

  onMount(() => {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    setTheme(currentTheme === "dark" ? "dark" : "light");
  });

  effect(() => {
    newebTool()?.toolContextUpdate.addListener(listener);
    return () => {
      newebTool()?.toolContextUpdate.removeListener(listener);
    };
  });

  return (
    <div class="flex flex-col h-screen w-screen bg-base-50 pt-[4rem] relative overflow-hidden">
      {/* Header immer oben */}
      <EditorTopNavigation />
      {/* Main-Content nimmt maximal den Rest, overflow-y-auto */}
      <div class="flex-1 h-full w-full">
        <Show when={newebTool()} fallback={<WaitingForTool />}>
          <NewebEditorTabsGrid />
        </Show>
      </div>
    </div>
  );
}


export const RenderEditor = (tool: NewebToolContext, id: string) => {
  let root = globalThis.document.getElementById(id);

  if (!root) {
    root = document.createElement("div");
    root.id = id;
    document.body.appendChild(root);
  }

  const dispose = render(() => <ErrorBoundary fallback={<WaitingForTool />}><NewebEditor tool={tool} /></ErrorBoundary>, root);

  return dispose; // dispose() entfernt das Solid-Root wieder
};