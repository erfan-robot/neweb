import type { Accessor, JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { tv } from "https://esm.sh/tailwind-variants";

const twRadio = tv({
  base: "inline-flex items-center gap-2",
  variants: {
    size: {
      sm: "text-sm",
      md: "text-base",
      lg: "text-lg",
    },
    color: {
      primary: "accent-blue-600",
      success: "accent-green-600",
      danger: "accent-red-600",
      gray: "accent-gray-400",
    },
    disabled: {
      true: "opacity-50 cursor-not-allowed",
      false: "",
    },
  },
  defaultVariants: {
    size: "md",
    color: "primary",
    disabled: false,
  },
});

export type RadioVariants = VariantProps<typeof twRadio>;

export type RadioProps = RadioVariants & {
  checked?: boolean;
  label?: string;
  value?: string;
  name?: string;
  disabled?: boolean;
  class?: string;
  style?: JSX.HTMLAttributes<HTMLLabelElement>["style"];
  onChange?: JSX.EventHandlerUnion<HTMLInputElement, Event>;
};

export function Radio(props: RadioProps) {
  const id = Math.random().toString(36).slice(2, 10);

  return (
    <label
      class={
        twRadio({
          size: props.size,
          color: props.color,
          disabled: props.disabled,
        }) + (props.class ? ` ${props.class}` : "")
      }
      style={props.style}
      for={id}
    >
      <input
        id={id}
        type="radio"
        checked={props.checked}
        value={props.value}
        name={props.name}
        disabled={props.disabled}
        class="accent-inherit"
        onChange={props.onChange}
      />
      {props.label}
    </label>
  );
}