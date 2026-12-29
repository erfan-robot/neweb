import { z } from "zod";

export type CheckboxComponentType = {
  type: "checkbox";
  props?: {
    checked?: boolean;
    label?: string;
    size?: "sm" | "md" | "lg";
    color?: "primary" | "success" | "danger" | "gray";
    disabled?: boolean;
    class?: string;
    style?: string | Record<string, string>;
    onChange?: unknown; // Event-Handler werden meist separat behandelt
  };
};

export const CheckboxSchema: z.ZodType<CheckboxComponentType> = z.object({
  type: z.literal("checkbox"),
  props: z.object({
    checked: z.boolean().optional(),
    label: z.string().optional(),
    size: z.enum(["sm", "md", "lg"]).optional(),
    color: z.enum(["primary", "success", "danger", "gray"]).optional(),
    disabled: z.boolean().optional(),
    class: z.string().optional(),
    style: z.union([z.string(), z.record(z.string(), z.string())]).optional(),
    onChange: z.unknown().optional(),
  }).optional(),
});