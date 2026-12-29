import { z } from "zod";

export type AvatarComponentType = {
  type: "avatar";
  props?: {
    src?: string;
    alt?: string;
    initials?: string;
    size?: "sm" | "md" | "lg" | "xl";
    border?: "none" | "thin" | "thick" | "primary" | "danger";
    shadow?: "none" | "sm" | "md" | "lg";
  };
};

export const AvatarSchema: z.ZodType<AvatarComponentType> = z.object({
  type: z.literal("avatar"),
  props: z.object({
    src: z.string().optional(),
    alt: z.string().optional(),
    initials: z.string().optional(),
    size: z.enum(["sm", "md", "lg", "xl"]).optional(),
    border: z.enum(["none", "thin", "thick", "primary", "danger"]).optional(),
    shadow: z.enum(["none", "sm", "md", "lg"]).optional(),
  }).optional(),
});