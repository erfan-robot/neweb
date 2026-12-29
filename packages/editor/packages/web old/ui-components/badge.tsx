import type { Accessor, JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { tv } from "https://esm.sh/tailwind-variants";

const twBadge = tv({
  base: "inline-block font-semibold px-2 py-0.5",
  variants: {
    color: {
      gray: "bg-gray-200 text-gray-800",
      primary: "bg-blue-500 text-white",
      success: "bg-green-500 text-white",
      danger: "bg-red-500 text-white",
      warning: "bg-yellow-400 text-black",
    },
    size: {
      sm: "text-xs",
      md: "text-sm",
      lg: "text-base",
    },
    rounded: {
      none: "",
      sm: "rounded-sm",
      md: "rounded-md",
      lg: "rounded-lg",
      full: "rounded-full",
    },
  },
  defaultVariants: {
    color: "gray",
    size: "md",
    rounded: "md",
  },
});

export type BadgeVariants = VariantProps<typeof twBadge>;

export type BadgeProps = BadgeVariants & {
  label?: string;
  class?: string;
  style?: JSX.HTMLAttributes<HTMLSpanElement>["style"];
  children?: JSX.Element;
};

export function Badge(props: BadgeProps) {
  return (
    <span class="relative inline-block" style={props.style}>
      {props.children}
      <span
        class={
          "absolute -top-1 -right-1 " +
          twBadge({
            color: props.color,
            size: props.size,
            rounded: props.rounded,
          }) +
          (props.class ? ` ${props.class}` : "")
        }
      >
        {props.label}
      </span>
    </span>
  );
}