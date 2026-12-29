import type { Accessor, JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { tv } from "https://esm.sh/tailwind-variants";

const twAlert = tv({
  base: "p-4 rounded-md flex items-start gap-2",
  variants: {
    type: {
      info: "bg-blue-50 text-blue-800 border border-blue-200",
      success: "bg-green-50 text-green-800 border border-green-200",
      warning: "bg-yellow-50 text-yellow-800 border border-yellow-200",
      danger: "bg-red-50 text-red-800 border border-red-200",
    },
  },
  defaultVariants: {
    type: "info",
  },
});

export type AlertVariants = VariantProps<typeof twAlert>;

export type AlertProps = AlertVariants & {
  title?: string;
  message?: string;
  class?: string;
  style?: JSX.HTMLAttributes<HTMLSpanElement>["style"];
};

export function Alert(props: AlertProps) {
  return (
    <div style={props.style}
      class={
        twAlert({
          type: props.type,
        }) + (props.class ? ` ${props.class}` : "")
      }
      role="alert"
    >
      <div>
        {props.title && <div class="font-bold mb-1">{props.title}</div>}
        <div>{props.message}</div>
      </div>
    </div>
  );
}