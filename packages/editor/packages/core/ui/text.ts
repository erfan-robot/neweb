import { z } from "zod";

export type TextComponentType = {
  type: "text";
  props?: {
    variant?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "label";
    color?: "default" | "muted" | "primary" | "danger" | "success";
    align?: "left" | "center" | "right" | "justify";
    type?: "headline" | "body" | "caption" | "overline";
    text?: string;
  };
};

export const TextSchema: z.ZodType<TextComponentType> = z.object({
  type: z.literal("text"),
  props: z.object({
    variant: z.enum(["h1", "h2", "h3", "h4", "h5", "h6", "p", "span", "label"])
      .optional(),
    color: z.enum(["default", "muted", "primary", "danger", "success"])
      .optional(),
    align: z.enum(["left", "center", "right", "justify"]).optional(),
    type: z.enum(["headline", "body", "caption", "overline"]).optional(),
    text: z.string().optional(),
  }).optional(),
});
