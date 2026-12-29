import type { BaseComponentType } from "./index.ts";
import { BaseComponentSchema } from "./index.ts";
import { z } from "zod";

type ButtonComponentType = {
  type: "button";
  props?: {
    value?: string;
    intent?: "primary" | "secondary";
    size?: "sm" | "lg";
    visible?: boolean;
    hidden?: boolean;
  };
  children?: BaseComponentType[];
};

export const ButtonSchema: z.ZodType<ButtonComponentType> = z.object({
  type: z.literal("button"),
  props: z.optional(z.union([
    z.object({
      value: z.optional(z.union([z.string(), z.undefined()])),
      intent: z.optional(
        z.union([z.enum(["primary", "secondary"]), z.undefined()]),
      ),
      size: z.optional(z.union([z.enum(["sm", "lg"]), z.undefined()])),
      visible: z.optional(z.union([z.boolean(), z.undefined()])),
      hidden: z.optional(z.union([z.boolean(), z.undefined()])),
    }),
    z.undefined(),
  ])),
  children: z.optional(z.array(z.lazy(() => BaseComponentSchema))),
});

export default ButtonSchema;
