import { z } from "zod";

export type TextareaComponentType = {
  type: "textarea";
  props?: {
    value?: string;
    placeholder?: string;
    rows?: number;
    cols?: number;
    disabled?: boolean;
    label?: string;
    size?: "sm" | "md" | "lg";
    class?: string;
    style?: string | Record<string, string>;
    onInput?: unknown;
    onChange?: unknown;
    resizeable?: boolean;
    autoHeight?: boolean;
  };
};

export const TextareaSchema: z.ZodType<TextareaComponentType> = z.object({
  type: z.literal("textarea"),
  props: z.object({
    value: z.string().optional(),
    placeholder: z.string().optional(),
    rows: z.number().optional(),
    cols: z.number().optional(),
    disabled: z.boolean().optional(),
    label: z.string().optional(),
    size: z.enum(["sm", "md", "lg"]).optional(),
    class: z.string().optional(),
    style: z.union([z.string(), z.record(z.string(), z.string())]).optional(),
    onInput: z.unknown().optional(),
    onChange: z.unknown().optional(),
    resizeable: z.boolean().optional(),
    autoHeight: z.boolean().optional(),
  }).optional(),
});