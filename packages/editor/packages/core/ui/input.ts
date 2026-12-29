import { z } from "zod";

// 1. TypeScript-Typ für die Input-Komponente
export type InputComponentType = {
  type: "input";
  props?: {
    type?: "text" | "number" | "password" | "email";
    value?: string | number;
    placeholder?: string;
    disabled?: boolean;
    size?: "sm" | "md" | "lg";
    label?: string;
  };
};

// 2. Zod-Schema für die Input-Komponente
export const InputSchema: z.ZodType<InputComponentType> = z.object({
  type: z.literal("input"),
  props: z.object({
    type: z.enum(["text", "number", "password", "email"]).optional(),
    value: z.union([z.string(), z.number()]).optional(),
    placeholder: z.string().optional(),
    disabled: z.boolean().optional(),
    size: z.enum(["sm", "md", "lg"]).optional(),
    label: z.string().optional(),
  }).optional(),
});
