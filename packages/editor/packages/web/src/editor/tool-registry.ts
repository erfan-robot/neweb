export type SpecRegistration = {
  type: string; // z.B. "SceneDef"
  schema: object; // Das JSON-Schema
  label?: string;
};

const specRegistry: Map<string, SpecRegistration> = new Map();

export function registerSpec(spec: SpecRegistration) {
  specRegistry.set(spec.type, spec);
}

export function getSpec(type: string): SpecRegistration | undefined {
  return specRegistry.get(type);
}

export type SpecTool = {
  id: string;
  label: string;
  icon?: React.ReactNode;
  component: (props: {data: unknown, schema: unknown}) => React.ReactNode;
};

// Tool-Registry für beliebige Spec-Typen
const toolRegistry: Map<string, Set<SpecTool>> = new Map();

export function registerTool(type: string, tool: SpecTool) {
  let tools = toolRegistry.get(type);
  if (!tools) {
    tools = new Set();
    toolRegistry.set(type, tools);
  }
  tools.add(tool);
}

export function getToolsForSpec(type: string): Set<SpecTool> | undefined {
  return toolRegistry.get(type);
}

const renderdTools: Map<string, SpecTool> = new Map();

export function renderTool(id: string, tool: SpecTool) {
  renderdTools.set(id, tool);
}
