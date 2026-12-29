import React from "react";
import type { ReactTool, ToolsContextType } from "./index.d.ts";

export const ToolsTabContext = React.createContext<ToolsContextType>(null as unknown as ToolsContextType);

export function ToolsProvider({
  children,
  addTool,
  removeTool,
}: {
  children: React.ReactNode;
  addTool: (tool: ReactTool) => void;
  removeTool: (id: number) => void;
}) {
  return (
    <ToolsTabContext.Provider value={{ addTool, removeTool }}>
      {children}
    </ToolsTabContext.Provider>
  );
}