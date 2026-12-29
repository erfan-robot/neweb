import type { ComponentType, InputDef } from "./index.d.ts";

export type NewebBlueprintTypes = Exclude<ComponentType, "auto" | "blueprint">;

export type NewebBlueprint = {
  version: string;
  name: string;
  description?: string;
  namespace?: string;
  type: string;
  config?: Record<string, any>;
};

