import type { BaseComponentType } from "./index.ts";
import { BaseComponentSchema } from "./index.ts";
import { z } from "zod";

export type BadgeComponentType = {
  type: "badge";
  props?: {
    label?: string;
    color?: "gray" | "primary" | "success" | "danger" | "warning";
    size?: "sm" | "md" | "lg";
    rounded?: "none" | "sm" | "md" | "lg" | "full";
  };
  children?: BaseComponentType[];
};

export const BadgeSchema: z.ZodType<BadgeComponentType> = z.object({
  type: z.literal("badge"),
  props: z.object({
    label: z.string().optional(),
    color: z.enum(["gray", "primary", "success", "danger", "warning"]).optional(),
    size: z.enum(["sm", "md", "lg"]).optional(),
    rounded: z.enum(["none", "sm", "md", "lg", "full"]).optional(),
  }).optional(),
  children: z.optional(z.array(z.lazy(() => BaseComponentSchema))),
});