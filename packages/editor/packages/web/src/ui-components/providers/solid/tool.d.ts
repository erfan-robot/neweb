import type {
  ToolContextProps,
  ToolContextSelectedItem,
  ToolTabItem,
  NewebUiComponentProps,
  UiComponentRef,
  NewebTool,
  Area,
  AreaTypes,
  NewbeToolInterface
} from "@neweb/api";
export type {
  ToolContextProps,
  AreaName,
  NewebToolContext,
  UIContainerOrientation,
  ToolContextUpdateEvent,
  NewbeToolInterface as Tool,
  AreaMap,
  AreaList,
  Area,
  AreaTypes,
  NewebUiComponentProps,
  ToolTabItem as ToolContextTabItem
} from "@neweb/api";
import type { JSX, Signal } from "solid-js";

export type SolidToolRef = UiComponentRef<JSX.Element>;
export type SolidTool = NewbeToolInterface<JSX.Element>;
export type SolidToolComponent = (params: ToolContextProps) => SolidToolRef;
export type ActiveToolMapType = Record<string, SolidToolRef>;
export type SolidToolArea = Area<JSX.Element>;
export type SolidToolAreas = Record<AreaTypes, SolidToolArea>;
export type SolidToolTabItem = ToolTabItem<JSX.Element>;

export type SolidAppContext = {
  newebTool: Signal<NewebTool>;
  tools: Signal<Record<string, SolidToolComponent>>;
  activeTools: Signal<ActiveToolMapType>;
  areas: Signal<SolidToolAreas>;
  tabs: Signal<Record<string, SolidToolTabItem>>;
  theme: Signal<"light" | "dark">;
  focusedItem: Signal<ToolContextSelectedItem | null>;
};


export interface ToolComponentSolidProps extends NewebUiComponentProps {
  tool?: NewebTool;
}

export type ToolComponentSolid = (ToolComponentProps) => JSX.Element;

export interface ToolTabSolid extends ToolContextSelectedItem<ToolComponentSolidProps> {
  id: number;
  component: ToolComponentSolid;
  params: ToolContextProps;
}

export interface TabItemSolid extends ToolTabItem<JSX.Element> {
  id: number;
  tabId: number;
  label: JSX.Element;
}

export type ToolMapSolid = Map<number, ToolComponentSolid>;

export interface ToolsContextType {
  addTool: (tool: ToolComponentSolid) => void;
  removeTool: (id: number) => void;
}