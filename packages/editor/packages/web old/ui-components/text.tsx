import type { JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { Dynamic } from "solid-js/web";
import { tv } from "https://esm.sh/tailwind-variants";

const twText = tv({
  base: "",
  variants: {
    variant: {
      h1: "text-4xl font-bold",
      h2: "text-3xl font-bold",
      h3: "text-2xl font-semibold",
      h4: "text-xl font-semibold",
      h5: "text-lg font-semibold",
      h6: "text-base font-semibold",
      p: "text-base",
      span: "text-base",
      small: "text-sm",
      code: "font-mono bg-gray-100 px-1 rounded",
    },
    color: {
      default: "text-gray-900",
      muted: "text-gray-500",
      primary: "text-blue-600",
      danger: "text-red-600",
      success: "text-green-600",
      warning: "text-yellow-600",
    },
    align: {
      left: "text-left",
      center: "text-center",
      right: "text-right",
      justify: "text-justify",
    },
  },
  defaultVariants: {
    variant: "p",
    color: "default",
    align: "left",
  },
});

export type TextVariants = VariantProps<typeof twText>;

export type TextProps = TextVariants & {
  text?: string;
  class?: string;
  style?: JSX.HTMLAttributes<HTMLElement>["style"];
  as?: keyof JSX.IntrinsicElements; // Optional: für explizite Tag-Wahl
};

export function Text(props: TextProps) {
  const Tag =
    props.as ||
    (props.variant === "h1" ||
    props.variant === "h2" ||
    props.variant === "h3" ||
    props.variant === "h4" ||
    props.variant === "h5" ||
    props.variant === "h6"
      ? props.variant
      : props.variant === "code"
      ? "code"
      : props.variant === "small"
      ? "small"
      : props.variant === "span"
      ? "span"
      : "p");

  return (
    <Dynamic
      component={Tag}
      class={
        twText({
          variant: props.variant,
          color: props.color,
          align: props.align,
        }) + (props.class ? ` ${props.class}` : "")
      }
      style={props.style}
    >
      {props.text}
    </Dynamic>
  );
}
