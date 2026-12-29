import type { Accessor, JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { tv } from "https://esm.sh/tailwind-variants";

const twCard = tv({
  base: "bg-white",
  variants: {
    shadow: {
      none: "",
      sm: "shadow-sm",
      md: "shadow-md",
      lg: "shadow-lg",
      xl: "shadow-xl",
    },
    padding: {
      "0": "p-0",
      "2": "p-2",
      "4": "p-4",
      "6": "p-6",
      "8": "p-8",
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
      thin: "border border-gray-200",
      thick: "border-2 border-gray-400",
      primary: "border border-blue-500",
      danger: "border border-red-500",
    },
    bg: {
      white: "bg-white",
      gray: "bg-gray-100",
      blue: "bg-blue-50",
      red: "bg-red-50",
      green: "bg-green-50",
      yellow: "bg-yellow-50",
    },
  },
  defaultVariants: {
    shadow: "md",
    padding: "4",
    rounded: "md",
    border: "thin",
    bg: "white",
  },
});

export type CardVariants = VariantProps<typeof twCard>;

export type CardProps = CardVariants & {
  children?: JSX.Element;
  class?: string;
  style?: JSX.HTMLAttributes<HTMLDivElement>["style"];
};

export function Card(props: CardProps) {
  return (
    <div
      class={
        twCard({
          shadow: props.shadow,
          padding: props.padding,
          rounded: props.rounded,
          border: props.border,
          bg: props.bg,
        }) + (props.class ? ` ${props.class}` : "")
      }
      style={props.style}
    >
      {props.children}
    </div>
  );
}
