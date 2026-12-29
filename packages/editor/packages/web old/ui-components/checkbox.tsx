import type { Accessor, JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { tv } from "https://esm.sh/tailwind-variants";

const twCheckbox = tv({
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

export type CheckboxVariants = VariantProps<typeof twCheckbox>;

export type CheckboxProps = CheckboxVariants & {
  checked?: boolean;
  label?: string;
  disabled?: boolean;
  class?: string;
  style?: JSX.HTMLAttributes<HTMLLabelElement>["style"];
  onChange?: JSX.EventHandlerUnion<HTMLInputElement, Event>;
};

export function Checkbox(props: CheckboxProps) {
  const id = Math.random().toString(36).slice(2, 10);

  return (
    <label
      class={
        twCheckbox({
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
        type="checkbox"
        checked={props.checked}
        disabled={props.disabled}
        class="accent-inherit"
        onChange={props.onChange}
      />
      {props.label}
    </label>
  );
}