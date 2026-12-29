import type { Accessor, JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { tv } from "https://esm.sh/tailwind-variants";

const twBox = tv({
  base: "",
  variants: {
    padding: {
      "0": "p-0",
      "1": "p-1",
      "2": "p-2",
      "3": "p-3",
      "4": "p-4",
      "5": "p-5",
      "6": "p-6",
      "8": "p-8",
      "10": "p-10",
      "12": "p-12",
      "16": "p-16",
    },
    margin: {
      "0": "m-0",
      "1": "m-1",
      "2": "m-2",
      "3": "m-3",
      "4": "m-4",
      "5": "m-5",
      "6": "m-6",
      "8": "m-8",
      "10": "m-10",
      "12": "m-12",
      "16": "m-16",
      "auto": "m-auto",
    },
    width: {
      "full": "w-full",
      "screen": "w-screen",
      "auto": "w-auto",
      "px": "w-px",
      "0": "w-0",
      "1": "w-1",
      "2": "w-2",
      "4": "w-4",
      "8": "w-8",
      "16": "w-16",
      "32": "w-32",
      "64": "w-64",
    },
    height: {
      "full": "h-full",
      "screen": "h-screen",
      "auto": "h-auto",
      "px": "h-px",
      "0": "h-0",
      "1": "h-1",
      "2": "h-2",
      "4": "h-4",
      "8": "h-8",
      "16": "h-16",
      "32": "h-32",
      "64": "h-64",
    },
    bg: {
      white: "bg-white",
      black: "bg-black",
      gray: "bg-gray-200",
      red: "bg-red-500",
      blue: "bg-blue-500",
      green: "bg-green-500",
      yellow: "bg-yellow-500",
      transparent: "bg-transparent",
    },
    border: {
      none: "border-0",
      thin: "border border-gray-300",
      thick: "border-4 border-gray-500",
      red: "border border-red-500",
      blue: "border border-blue-500",
    },
    rounded: {
      none: "rounded-none",
      sm: "rounded-sm",
      md: "rounded-md",
      lg: "rounded-lg",
      full: "rounded-full",
    },
    display: {
      block: "block",
      inline: "inline",
      flex: "flex",
      inlineFlex: "inline-flex",
      grid: "grid",
      hidden: "hidden",
    },
  },
});

export type BoxVariants = VariantProps<typeof twBox>;

export type BoxProps = BoxVariants & {
  children?: JSX.Element;
  class?: string;
  style?: JSX.HTMLAttributes<HTMLDivElement>["style"];
};

export function Box(props: BoxProps) {
  return (
    <div
      class={
        twBox({
          padding: props.padding,
          margin: props.margin,
          width: props.width,
          height: props.height,
          bg: props.bg,
          border: props.border,
          rounded: props.rounded,
          display: props.display,
        }) + (props.class ? ` ${props.class}` : "")
      }
      style={props.style}
    >
      {props.children}
    </div>
  );
}
