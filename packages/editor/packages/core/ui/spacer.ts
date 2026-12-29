import { z } from "zod";

export type SpacerComponentType = {
  type: "spacer";
  props?: {
    direction?: "horizontal" | "vertical";
    size?: "0" | "1" | "2" | "4" | "8" | "16";
  };
};

export const SpacerSchema: z.ZodType<SpacerComponentType> = z.object({
  type: z.literal("spacer"),
  props: z.object({
    direction: z.enum(["horizontal", "vertical"]).optional(),
    size: z.enum(["0", "1", "2", "4", "8", "16"]).optional(),
  }).optional(),
});
