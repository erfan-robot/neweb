import { z } from "zod";

export type ProgressComponentType = {
  type: "progress";
  props: {
    value: number;
    color?: "gray" | "primary" | "success" | "danger";
    size?: "sm" | "md" | "lg";
    rounded?: "none" | "sm" | "md" | "lg" | "full";
    label?: string;
  };
};

export const ProgressSchema: z.ZodType<ProgressComponentType> = z.object({
  type: z.literal("progress"),
  props: z.object({
    value: z.number(),
    color: z.enum(["gray", "primary", "success", "danger"]).optional(),
    size: z.enum(["sm", "md", "lg"]).optional(),
    rounded: z.enum(["none", "sm", "md", "lg", "full"]).optional(),
    label: z.string().optional(),
  }),
});