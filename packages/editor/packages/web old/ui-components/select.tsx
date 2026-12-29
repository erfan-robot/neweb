import type { Accessor, JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { tv } from "https://esm.sh/tailwind-variants";


const twSelect = tv({
  base: "block w-full border outline-none transition bg-white",
  variants: {
    size: {
      sm: "text-sm px-2 py-1 rounded",
      md: "text-base px-3 py-2 rounded-md",
      lg: "text-lg px-4 py-3 rounded-lg",
    },
    disabled: {
      true: "bg-gray-100 cursor-not-allowed opacity-60",
      false: "",
    },
    variant: {
      default: "",
      filled: "bg-gray-100",
      outlined: "border-2",
    },
  },
  defaultVariants: {
    size: "md",
    disabled: false,
    variant: "default",
  },
});

export type SelectVariants = VariantProps<typeof twSelect>;

export type SelectOption = {
  label: string;
  value: string;
};

export type SelectProps = SelectVariants & {
  options: SelectOption[];
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  class?: string;
  style?: JSX.HTMLAttributes<HTMLSelectElement>["style"];
  onChange?: JSX.EventHandlerUnion<HTMLSelectElement, Event>;
};

export function Select(props: SelectProps) {
  return (
    <select
      value={props.value}
      disabled={props.disabled}
      class={
        twSelect({
          size: props.size,
          disabled: props.disabled,
          variant: props.variant,
        }) + (props.class ? ` ${props.class}` : "")
      }
      style={props.style}
      onChange={props.onChange}
    >
      {props.placeholder && (
        <option value="" disabled selected={!props.value}>
          {props.placeholder}
        </option>
      )}
      {props.options.map((opt) => (
        <option value={opt.value}>{opt.label}</option>
      ))}
    </select>
  );
}