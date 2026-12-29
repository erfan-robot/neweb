import type { Accessor, JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { tv } from "https://esm.sh/tailwind-variants";

const twTextarea = tv({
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

export type TextareaVariants = VariantProps<typeof twTextarea>;

export type TextareaProps = TextareaVariants & {
  value?: string;
  placeholder?: string;
  rows?: number;
  cols?: number;
  disabled?: boolean;
  label?: string;
  class?: string;
  style?: JSX.HTMLAttributes<HTMLTextAreaElement>["style"];
  onInput?: JSX.EventHandlerUnion<HTMLTextAreaElement, InputEvent>;
  onChange?: JSX.EventHandlerUnion<HTMLTextAreaElement, Event>;
  resizeable?: boolean;
  autoHeight?: boolean;
};

export function Textarea(props: TextareaProps) {
  const id = Math.random().toString(36).slice(2, 10);
  let textareaRef: HTMLTextAreaElement | undefined;

  // Initiales AutoHeight
  function setInitialHeight() {
    if (props.autoHeight && textareaRef) {
      textareaRef.style.height = "auto";
      textareaRef.style.height = textareaRef.scrollHeight + "px";
    }
  }

  // Bei Mount und Value-Änderung anpassen
  if (props.autoHeight) {
    setTimeout(setInitialHeight, 0);
  }

  return (
    <textarea
      ref={textareaRef}
      id={id}
      value={props.value ?? ""}
      placeholder={props.placeholder}
      rows={props.rows}
      cols={props.cols}
      disabled={props.disabled}
      class={
        twTextarea({
          size: props.size,
          disabled: props.disabled,
        }) +
        (props.class ? ` ${props.class}` : "") +
        (props.resizeable === false ? " resize-none" : " resize")
      }
      style={props.style}
      onInput={(e) => {
        if (props.autoHeight && textareaRef) {
          textareaRef.style.height = "auto";
          textareaRef.style.height = textareaRef.scrollHeight + "px";
        }
        // Nur aufrufen, wenn es wirklich eine Funktion ist:
        if (typeof props.onInput === "function") props.onInput(e);
      }}
      onChange={props.onChange}
    />
  );
}