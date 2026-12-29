import type { BaseComponentType } from "./index.ts";
import { BaseComponentSchema } from "./index.ts";
import { z } from "zod";

type StackComponentType = {
  type: "stack";
  props?: {
    direction?: "row" | "column";
    align?: "start" | "center" | "end" | "stretch";
    justify?: "start" | "center" | "end" | "between" | "around" | "evenly";
    wrap?: "wrap" | "nowrap";
    gap?:
      | "0"
      | "1"
      | "2"
      | "3"
      | "4"
      | "5"
      | "6"
      | "7"
      | "8"
      | "9"
      | "10"
      | "11"
      | "12";
    visible?: boolean;
    hidden?: boolean;
  };
  children?: BaseComponentType[];
};

export const StackSchema: z.ZodType<StackComponentType> = z.object({
  type: z.literal("stack"),
  props: z.union([
    z.object({
      direction: z.union([z.enum(["row", "column"]), z.undefined()]),
      align: z.union([
        z.enum(["start", "center", "end", "stretch"]),
        z.undefined(),
      ]),
      justify: z.union([
        z.enum([
          "start",
          "center",
          "end",
          "between",
          "around",
          "evenly",
        ]),
        z.undefined(),
      ]),
      wrap: z.union([z.enum(["wrap", "nowrap"]), z.undefined()]),
      gap: z.union([
        z.enum([
          "0",
          "1",
          "2",
          "3",
          "4",
          "5",
          "6",
          "7",
          "8",
          "9",
          "10",
          "11",
          "12",
        ]),
        z.undefined(),
      ]),
      visible: z.union([z.boolean(), z.undefined()]),
      hidden: z.union([z.boolean(), z.undefined()]),
    }),
    z.undefined(),
  ]),
  children: z.optional(z.array(z.lazy(() => BaseComponentSchema))),
});

export default StackSchema;
