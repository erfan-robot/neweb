import type { Accessor, JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { tv } from "https://esm.sh/tailwind-variants";

const twButton = tv({
  base: "inline-flex items-center justify-center font-semibold transition focus:outline-none",
  variants: {
    intent: {
      primary: "bg-blue-600 text-white hover:bg-blue-700",
      secondary: "bg-gray-200 text-gray-800 hover:bg-gray-300",
      danger: "bg-red-600 text-white hover:bg-red-700",
      ghost: "bg-transparent text-blue-600 hover:bg-blue-50",
    },
    size: {
      sm: "text-sm px-3 py-1.5 rounded",
      md: "text-base px-4 py-2 rounded-md",
      lg: "text-lg px-6 py-3 rounded-lg",
    },
    visible: {
      true: "",
      false: "hidden",
    },
    disabled: {
      true: "opacity-50 cursor-not-allowed pointer-events-none",
      false: "",
    },
  },
  defaultVariants: {
    intent: "primary",
    size: "md",
    visible: true,
    disabled: false,
  },
});

export type ButtonVariants = VariantProps<typeof twButton>;

export type ButtonProps = ButtonVariants & {
  children?: JSX.Element;
  value?: string;
  type?: "button" | "submit" | "reset";
  class?: string;
  style?: JSX.HTMLAttributes<HTMLSpanElement>["style"];
  onClick?: JSX.EventHandlerUnion<HTMLButtonElement, MouseEvent>;
};

export function Button(props: ButtonProps) {
  return (
    <button
      type={props.type ?? "button"}
      style={props.style}
      class={
        twButton({
          intent: props.intent,
          size: props.size,
          visible: props.visible,
          disabled: props.disabled,
        }) + (props.class ? ` ${props.class}` : "")
      }
      disabled={props.disabled}
      onClick={props.onClick}
    >
      {props.value}
      {props.children}
    </button>
  );
}
