import { z } from "zod";

// 1. TypeScript-Typ für die Image-Komponente
export type ImageComponentType = {
  type: "image";
  props: {
    src: string;
    alt: string;
    width?: string | number;
    height?: string | number;
    fit?: "cover" | "contain" | "fill" | "none" | "scale-down";
    rounded?: "none" | "sm" | "md" | "lg" | "full";
    border?: "none" | "thin" | "thick" | "primary" | "danger";
    shadow?: "none" | "sm" | "md" | "lg" | "xl";
    loading?: "lazy" | "eager";
  };
};

// 2. Zod-Schema für die Image-Komponente
export const ImageSchema: z.ZodType<ImageComponentType> = z.object({
  type: z.literal("image"),
  props: z.object({
    src: z.string(),
    alt: z.string(),
    width: z.union([z.string(), z.number()]).optional(),
    height: z.union([z.string(), z.number()]).optional(),
    fit: z.enum(["cover", "contain", "fill", "none", "scale-down"]).optional(),
    rounded: z.enum(["none", "sm", "md", "lg", "full"]).optional(),
    border: z.enum(["none", "thin", "thick", "primary", "danger"]).optional(),
    shadow: z.enum(["none", "sm", "md", "lg", "xl"]).optional(),
    loading: z.enum(["lazy", "eager"]).optional(),
  }),
});
