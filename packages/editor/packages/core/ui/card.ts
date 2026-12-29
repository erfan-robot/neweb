import type { BaseComponentType } from "./index.ts";
import { BaseComponentSchema } from "./index.ts";
import { z } from "zod";

export type CardComponentType = {
  type: "card";
  props?: {
    shadow?: "none" | "sm" | "md" | "lg" | "xl";
    padding?: "0" | "2" | "4" | "6" | "8";
    rounded?: "none" | "sm" | "md" | "lg" | "full";
    border?: "none" | "thin" | "thick" | "primary" | "danger";
    bg?: "white" | "gray" | "blue" | "red" | "green" | "yellow";
  };
  children?: BaseComponentType[];
};

export const CardSchema: z.ZodType<CardComponentType> = z.lazy(() =>
  z.object({
    type: z.literal("card"),
    props: z.object({
      shadow: z.enum(["none", "sm", "md", "lg", "xl"]).optional(),
      padding: z.enum(["0", "2", "4", "6", "8"]).optional(),
      rounded: z.enum(["none", "sm", "md", "lg", "full"]).optional(),
      border: z.enum(["none", "thin", "thick", "primary", "danger"]).optional(),
      bg: z.enum(["white", "gray", "blue", "red", "green", "yellow"])
        .optional(),
    }).optional(),
    children: z.optional(z.array(z.lazy(() => BaseComponentSchema))),
  })
);
