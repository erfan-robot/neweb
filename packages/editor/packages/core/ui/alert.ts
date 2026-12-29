import { z } from "zod";

export type AlertComponentType = {
  type: "alert";
  props?: {
    type?: "info" | "success" | "warning" | "danger";
    title?: string;
    message?: string;
    class?: string;
    style?: string | Record<string, string>;
  };
};

export const AlertSchema: z.ZodType<AlertComponentType> = z.object({
  type: z.literal("alert"),
  props: z.object({
    type: z.enum(["info", "success", "warning", "danger"]).optional(),
    title: z.string().optional(),
    message: z.string().optional(),
    class: z.string().optional(),
    style: z.union([z.string(), z.record(z.string(), z.string())]).optional(),
  }).optional(),
});