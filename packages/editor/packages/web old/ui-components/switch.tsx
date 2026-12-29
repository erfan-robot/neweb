import type { Accessor, JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { tv } from "https://esm.sh/tailwind-variants";

const twSwitch = tv({
  base: "inline-flex items-center gap-2 select-none",
  variants: {
    size: {
      sm: "text-sm",
      md: "text-base",
      lg: "text-lg",
    },
    color: {
      primary: "",
      success: "",
      danger: "",
      gray: "",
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

export type SwitchVariants = VariantProps<typeof twSwitch>;

export type SwitchProps = SwitchVariants & {
  checked?: boolean;
  label?: string;
  disabled?: boolean;
  class?: string;
  style?: JSX.HTMLAttributes<HTMLLabelElement>["style"];
  onChange?: JSX.EventHandlerUnion<HTMLInputElement, Event>;
};

export function Switch(props: SwitchProps) {
  const id = Math.random().toString(36).slice(2, 10);

  // Farben für den Track je nach checked/color
  const trackColor = () => {
    if (props.disabled) return "bg-gray-300";
    if (props.checked) {
      switch (props.color) {
        case "success":
          return "bg-green-500";
        case "danger":
          return "bg-red-500";
        case "gray":
          return "bg-gray-500";
        default:
          return "bg-blue-600";
      }
    }
    return "bg-gray-300";
  };

  return (
    <label
      class={
        twSwitch({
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
        class="sr-only peer"
        onChange={props.onChange}
      />
      <span
        class={
          `relative w-10 h-6 flex items-center rounded-full transition-colors duration-200 ${trackColor()}`
        }
      >
        <span
          class={
            "absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-md transition-transform duration-200" +
            (props.checked ? " translate-x-4" : "")
          }
        />
      </span>
      {props.label}
    </label>
  );
}