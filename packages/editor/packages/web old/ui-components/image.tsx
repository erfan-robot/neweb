import type { JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { tv } from "https://esm.sh/tailwind-variants";

const twImage = tv({
  base: "object-center",
  variants: {
    fit: {
      cover: "object-cover",
      contain: "object-contain",
      fill: "object-fill",
      none: "object-none",
      "scale-down": "object-scale-down",
    },
    rounded: {
      none: "",
      sm: "rounded-sm",
      md: "rounded-md",
      lg: "rounded-lg",
      full: "rounded-full",
    },
    border: {
      none: "",
      thin: "border border-gray-300",
      thick: "border-4 border-gray-500",
      primary: "border border-blue-500",
      danger: "border border-red-500",
    },
    shadow: {
      none: "",
      sm: "shadow-sm",
      md: "shadow-md",
      lg: "shadow-lg",
      xl: "shadow-xl",
    },
  },
});

export type ImageVariants = VariantProps<typeof twImage>;

export type ImageProps = ImageVariants & {
  src: string;
  alt: string;
  width?: string | number;
  height?: string | number;
  loading?: "lazy" | "eager";
  class?: string;
  style?: JSX.HTMLAttributes<HTMLImageElement>["style"];
};

export function Image(props: ImageProps) {
  return (
    <img
      src={props.src}
      alt={props.alt}
      width={props.width}
      height={props.height}
      loading={props.loading}
      class={
        twImage({
          fit: props.fit,
          rounded: props.rounded,
          border: props.border,
          shadow: props.shadow,
        }) + (props.class ? ` ${props.class}` : "")
      }
      style={props.style}
    />
  );
}
