import { z } from "zod";

export type TabItem = {
  label: string;
  key?: string;
  disabled?: boolean;
};

export type TabsComponentType = {
  type: "tabs";
  props?: {
    tabs: TabItem[];
    value?: string;
    size?: "sm" | "md" | "lg";
    variant?: "underline" | "pills";
    class?: string;
    style?: string | Record<string, string>;
    onChange?: unknown;
  };
};

export const TabsSchema: z.ZodType<TabsComponentType> = z.object({
  type: z.literal("tabs"),
  props: z.object({
    tabs: z.array(
      z.object({
        label: z.string(),
        key: z.string().optional(),
        disabled: z.boolean().optional(),
      })
    ),
    value: z.string().optional(),
    size: z.enum(["sm", "md", "lg"]).optional(),
    variant: z.enum(["underline", "pills"]).optional(),
    class: z.string().optional(),
    style: z.union([z.string(), z.record(z.string(), z.string())]).optional(),
    onChange: z.unknown().optional(),
  }).optional(),
});