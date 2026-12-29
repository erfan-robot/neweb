import { z } from "zod";

export type SelectOption = {
  label: string;
  value: string;
};

export type SelectComponentType = {
  type: "select";
  props?: {
    options: SelectOption[];
    value?: string;
    placeholder?: string;
    size?: "sm" | "md" | "lg";
    disabled?: boolean;
    variant?: "default" | "filled" | "outlined";
    class?: string;
    style?: string | Record<string, string>;
    onChange?: unknown; // Events werden meist separat gehandhabt
  };
};

export const SelectSchema: z.ZodType<SelectComponentType> = z.object({
  type: z.literal("select"),
  props: z.object({
    options: z.array(z.object({
      label: z.string(),
      value: z.string(),
    })),
    value: z.string().optional(),
    placeholder: z.string().optional(),
    size: z.enum(["sm", "md", "lg"]).optional(),
    disabled: z.boolean().optional(),
    variant: z.enum(["default", "filled", "outlined"]).optional(),
    class: z.string().optional(),
    style: z.union([z.string(), z.record(z.string(), z.string())]).optional(),
    onChange: z.unknown().optional(),
  }).optional(),
});