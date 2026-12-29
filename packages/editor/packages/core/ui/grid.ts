import type { BaseComponentType } from "./index.ts";
import { BaseComponentSchema } from "./index.ts";
import { z } from "zod";

export type GridComponentType = {
  type: "grid";
  props?: {
    columns?: "1" | "2" | "3" | "4" | "5" | "6" | "8" | "12";
    rows?: "1" | "2" | "3" | "4" | "6" | "12";
    gap?: "0" | "1" | "2" | "4" | "8" | "12";
    align?: "start" | "center" | "end" | "stretch";
    justify?: "start" | "center" | "end" | "between" | "around" | "evenly";
  };
  children?: BaseComponentType[];
};

export const GridSchema: z.ZodType<GridComponentType> = z.lazy(() =>
  z.object({
    type: z.literal("grid"),
    props: z.object({
      columns: z.enum(["1", "2", "3", "4", "5", "6", "8", "12"]).optional(),
      rows: z.enum(["1", "2", "3", "4", "6", "12"]).optional(),
      gap: z.enum(["0", "1", "2", "4", "8", "12"]).optional(),
      align: z.enum(["start", "center", "end", "stretch"]).optional(),
      justify: z.enum(["start", "center", "end", "between", "around", "evenly"])
        .optional(),
    }).optional(),
    children: z.optional(z.array(z.lazy(() => BaseComponentSchema))),
  })
);
