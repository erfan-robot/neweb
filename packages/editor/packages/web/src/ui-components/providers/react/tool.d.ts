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
import type { JSX, Signal } from "react";

export type ReactToolRef = UiComponentRef<JSX.Element>;
export type ReactTool = NewbeToolInterface<JSX.Element>;
export type ReactToolComponent = (params: ToolContextProps) => ReactToolRef;
export type ActiveToolMapType = Record<string, ReactToolRef>;
export type ReactToolArea = Area<JSX.Element>;
export type ReactToolAreas = Record<AreaTypes, ReactToolArea>;
export type ReactToolTabItem = ToolTabItem<JSX.Element>;

export type ReactAppContext = {
  newebtool: Signal<NewebTool>;
  tools: Signal<Record<string, ReactToolComponent>>;
  activeTools: Signal<ActiveToolMapType>;
  areas: Signal<ReactToolAreas>;
  tabs: Signal<Record<string, ReactToolTabItem>>;
};


export interface ToolComponentReactProps extends NewebUiComponentProps {
  tool?: NewebTool;
}

export type ToolComponentReact = (ToolComponentProps) => JSX.Element;

export interface ToolTabReact extends ToolContextSelectedItem<ToolComponentReactProps> {
  id: number;
  component: ToolComponentReact;
  params: ToolContextProps;
}

export interface TabItemReact extends ToolTabItem<JSX.Element> {
  id: number;
  tabId: number;
  label: JSX.Element;
}

export type ToolMapReact = Map<number, ToolComponentReact>;

export interface ToolsContextType {
  addTool: (tool: ToolComponentReact) => void;
  removeTool: (id: number) => void;
}