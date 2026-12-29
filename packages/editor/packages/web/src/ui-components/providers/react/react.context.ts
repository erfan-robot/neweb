import { createContext, useContext } from "react";
import type { NewebToolContext } from "@neweb/api";
import type {
  ReactToolList,
  ToolMapSolid,
  AreaMap,
  AreaList,
  TabItemSolid
} from "./index.d.ts";

// Das zentrale Context-Objekt
export type ReactToolContextType = {
  toolContext: NewebToolContext;
  toolsMap: ToolMapSolid;
  visibleToolsMap: ToolMapSolid;
  visibleToolsList: ReactToolList;
  areasMap: AreaMap;
  areasList: AreaList;
  tabItems: TabItemSolid[];
};

export const ReactToolContext = createContext<ReactToolContextType>(null as unknown as ReactToolContextType);

// Custom Hooks für gezielten Zugriff
export function useToolContext() {
  return useContext(ReactToolContext).toolContext;
}

export function useTools() {
  return useContext(ReactToolContext).toolsMap;
}

export function useVisibleTools() {
  return useContext(ReactToolContext).visibleToolsMap;
}

export function useVisibleToolsList() {
  return useContext(ReactToolContext).visibleToolsList;
}

export function useAreas() {
  return useContext(ReactToolContext).areasMap;
}

export function useAreaList() {
  return useContext(ReactToolContext).areasList;
}

export function useTabItems() {
  return useContext(ReactToolContext).tabItems;
}