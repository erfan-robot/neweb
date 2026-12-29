import type { Accessor, JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { tv } from "https://esm.sh/tailwind-variants";

const twInput = tv({
  base: "block w-full border outline-none transition",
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
  },
  defaultVariants: {
    size: "md",
    disabled: false,
  },
});

export type InputVariants = VariantProps<typeof twInput>;

export type InputProps = InputVariants & {
  type?: "text" | "number" | "password" | "email";
  value?: string | number;
  placeholder?: string;
  disabled?: boolean;
  label?: string;
  class?: string;
  style?: JSX.HTMLAttributes<HTMLInputElement>["style"];
  onInput?: JSX.EventHandlerUnion<HTMLInputElement, InputEvent>;
  onChange?: JSX.EventHandlerUnion<HTMLInputElement, Event>;
};

export function Input(props: InputProps) {
  const id = Math.random().toString(36).slice(2, 10);

  return (
    <div>
      {props.label && (
        <label for={id} class="block mb-1 font-medium">
          {props.label}
        </label>
      )}
      <input
        id={id}
        type={props.type ?? "text"}
        value={props.value}
        placeholder={props.placeholder}
        disabled={props.disabled}
        class={
          twInput({
            size: props.size,
            disabled: props.disabled,
          }) + (props.class ? ` ${props.class}` : "")
        }
        style={props.style}
        onInput={props.onInput}
        onChange={props.onChange}
      />
    </div>
  );
}
