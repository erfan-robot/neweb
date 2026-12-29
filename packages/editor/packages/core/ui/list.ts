import { z } from "zod";

export type ListComponentType = {
  type: "list";
  props?: {
    items?: string[];
    variant?: "ul" | "ol" | "none";
    spacing?: "0" | "1" | "2" | "4";
  };
};

export const ListSchema: z.ZodType<ListComponentType> = z.object({
  type: z.literal("list"),
  props: z.object({
    items: z.array(z.string()).optional(),
    variant: z.enum(["ul", "ol", "none"]).optional(),
    spacing: z.enum(["0", "1", "2", "4"]).optional(),
  }).optional(),
});
