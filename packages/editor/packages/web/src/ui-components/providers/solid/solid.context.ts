import type { NewebTool, ToolContextSelectedItem } from "@neweb/api";
import type { SolidAppContext, SolidToolComponent, SolidToolAreas, SolidToolRef, SolidToolTabItem } from "./index.d.ts";
import type { Signal } from "solid-js";
import { createStore } from "solid-js/store";


export const [newebSolidApp, setNewebSolidApp] = createStore<SolidAppContext>({
  newebTool: undefined as Signal<NewebTool>,
  tools: undefined as Signal<Record<string, SolidToolComponent>>,
  activeTools: undefined as Signal<Record<string, SolidToolRef>>,
  areas: undefined as Signal<SolidToolAreas>,
  tabs: undefined as Signal<Record<string, SolidToolTabItem>>,
  theme: undefined as Signal<"light" | "dark">,
  focusedItem: undefined as Signal<ToolContextSelectedItem | null>
});