import { z } from "zod";

export type SwitchComponentType = {
  type: "switch";
  props?: {
    checked?: boolean;
    label?: string;
    size?: "sm" | "md" | "lg";
    color?: "primary" | "success" | "danger" | "gray";
    disabled?: boolean;
    class?: string;
    style?: string | Record<string, string>;
    onChange?: unknown;
  };
};

export const SwitchSchema: z.ZodType<SwitchComponentType> = z.object({
  type: z.literal("switch"),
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