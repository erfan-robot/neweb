import type { JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { tv } from "https://esm.sh/tailwind-variants";

const twProgress = tv({
  base: "w-full bg-gray-200 overflow-hidden relative",
  variants: {
    color: {
      gray: "bg-gray-400",
      primary: "bg-blue-500",
      success: "bg-green-500",
      danger: "bg-red-500",
    },
    size: {
      sm: "h-1",
      md: "h-2",
      lg: "h-4",
    },
    rounded: {
      none: "",
      sm: "rounded-sm",
      md: "rounded-md",
      lg: "rounded-lg",
      full: "rounded-full",
    },
  },
  defaultVariants: {
    color: "primary",
    size: "md",
    rounded: "md",
  },
});

export type ProgressVariants = VariantProps<typeof twProgress>;

export type ProgressProps = ProgressVariants & {
  value: number;
  label?: string;
  class?: string;
  style?: JSX.HTMLAttributes<HTMLDivElement>["style"];
};

export function Progress(props: ProgressProps) {
  const value = Math.max(0, Math.min(100, Number(props.value ?? 0)));
  return (
    <div
      class={
        twProgress({
          size: props.size,
          rounded: props.rounded,
        }) + (props.class ? ` ${props.class}` : "")
      }
      style={props.style}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        class={
          "transition-all duration-300 " +
          twProgress({
            color: props.color,
            size: props.size,
            rounded: props.rounded,
          })
        }
        style={{ width: `${value}%` }}
      />
      {props.label && (
        <span class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-xs font-medium pointer-events-none">
          {props.label}
        </span>
      )}
    </div>
  );
}