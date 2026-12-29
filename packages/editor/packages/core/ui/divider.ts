import { z } from "zod";

export type DividerComponentType = {
  type: "divider";
  props?: {
    direction?: "horizontal" | "vertical";
    thickness?: "1" | "2" | "4";
    color?:
      | "gray"
      | "dark"
      | "red"
      | "blue"
      | "green"
      | "yellow"
      | "black"
      | "white";
    variant?: "solid" | "dashed" | "dotted";
    margin?: "0" | "2" | "4" | "8";
  };
};

export const DividerSchema: z.ZodType<DividerComponentType> = z.object({
  type: z.literal("divider"),
  props: z.object({
    direction: z.enum(["horizontal", "vertical"]).optional(),
    thickness: z.enum(["1", "2", "4"]).optional(),
    color: z.enum([
      "gray",
      "dark",
      "red",
      "blue",
      "green",
      "yellow",
      "black",
      "white",
    ]).optional(),
    variant: z.enum(["solid", "dashed", "dotted"]).optional(),
    margin: z.enum(["0", "2", "4", "8"]).optional(),
  }).optional(),
});
