import type { Accessor, JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { tv } from "https://esm.sh/tailwind-variants";

const twDivider = tv({
  base: "shrink-0 bg-gray-300",
  variants: {
    direction: {
      horizontal: "w-full h-px",
      vertical: "h-full w-px",
    },
    thickness: {
      "1": "",
      "2": "h-0.5 w-0.5",
      "4": "h-1 w-1",
    },
    color: {
      gray: "bg-gray-300",
      dark: "bg-gray-700",
      red: "bg-red-400",
      blue: "bg-blue-400",
      green: "bg-green-400",
      yellow: "bg-yellow-400",
      black: "bg-black",
      white: "bg-white",
    },
    variant: {
      solid: "",
      dashed: "border-dashed border",
      dotted: "border-dotted border",
    },
    margin: {
      "0": "my-0 mx-0",
      "2": "my-2 mx-2",
      "4": "my-4 mx-4",
      "8": "my-8 mx-8",
    },
  },
  defaultVariants: {
    direction: "horizontal",
    thickness: "1",
    color: "gray",
    variant: "solid",
    margin: "0",
  },
});

export type DividerVariants = VariantProps<typeof twDivider>;

export type DividerProps = DividerVariants & {
  class?: string;
  style?: JSX.HTMLAttributes<HTMLDivElement>["style"];
};

export function Divider(props: DividerProps) {
  return (
    <div
      class={
        twDivider({
          direction: props.direction,
          thickness: props.thickness,
          color: props.color,
          variant: props.variant,
          margin: props.margin,
        }) + (props.class ? ` ${props.class}` : "")
      }
      style={props.style}
      aria-orientation={props.direction}
      role="separator"
    />
  );
}
