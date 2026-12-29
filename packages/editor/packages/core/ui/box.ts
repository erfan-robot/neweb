import type { BaseComponentType } from "./index.ts";
import { BaseComponentSchema } from "./index.ts";
import { z } from "zod";

type BoxComponentType = {
  type: "box";
  props?: {
    padding?:
      | "0"
      | "1"
      | "2"
      | "3"
      | "4"
      | "5"
      | "6"
      | "8"
      | "10"
      | "12"
      | "16";
    margin?:
      | "0"
      | "1"
      | "2"
      | "3"
      | "4"
      | "5"
      | "6"
      | "8"
      | "10"
      | "12"
      | "16"
      | "auto";
    width?:
      | "full"
      | "screen"
      | "auto"
      | "px"
      | "0"
      | "1"
      | "2"
      | "4"
      | "8"
      | "16"
      | "32"
      | "64";
    height?:
      | "full"
      | "screen"
      | "auto"
      | "px"
      | "0"
      | "1"
      | "2"
      | "4"
      | "8"
      | "16"
      | "32"
      | "64";
    bg?:
      | "white"
      | "black"
      | "gray"
      | "red"
      | "blue"
      | "green"
      | "yellow"
      | "transparent";
    border?: "none" | "thin" | "thick" | "red" | "blue";
    rounded?: "none" | "sm" | "md" | "lg" | "full";
    display?: "block" | "inline" | "flex" | "inlineFlex" | "grid" | "hidden";
  };
  children?: BaseComponentType[];
};

export const BoxSchema: z.ZodType<BoxComponentType> = z.lazy(() =>
  z.object({
    type: z.literal("box"),
    props: z.object({
      padding: z.enum([
        "0",
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "8",
        "10",
        "12",
        "16",
      ]).optional(),
      margin: z.enum([
        "0",
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "8",
        "10",
        "12",
        "16",
        "auto",
      ]).optional(),
      width: z.enum([
        "full",
        "screen",
        "auto",
        "px",
        "0",
        "1",
        "2",
        "4",
        "8",
        "16",
        "32",
        "64",
      ]).optional(),
      height: z.enum([
        "full",
        "screen",
        "auto",
        "px",
        "0",
        "1",
        "2",
        "4",
        "8",
        "16",
        "32",
        "64",
      ]).optional(),
      bg: z.enum([
        "white",
        "black",
        "gray",
        "red",
        "blue",
        "green",
        "yellow",
        "transparent",
      ]).optional(),
      border: z.enum(["none", "thin", "thick", "red", "blue"]).optional(),
      rounded: z.enum(["none", "sm", "md", "lg", "full"]).optional(),
      display: z.enum([
        "block",
        "inline",
        "flex",
        "inlineFlex",
        "grid",
        "hidden",
      ]).optional(),
    }).optional(),
    children: z.array(BaseComponentSchema).optional(),
  })
);
