import type { JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { tv } from "https://esm.sh/tailwind-variants";

const twSpacer = tv({
  base: "shrink-0",
  variants: {
    direction: {
      horizontal: "",
      vertical: "",
    },
    size: {
      "0": "",
      "1": "",
      "2": "",
      "4": "",
      "8": "",
      "16": "",
    },
  },
  defaultVariants: {
    direction: "vertical",
    size: "4",
  },
});

export type SpacerVariants = VariantProps<typeof twSpacer>;

export type SpacerProps = SpacerVariants & {
  class?: string;
  style?: JSX.HTMLAttributes<HTMLDivElement>["style"];
};

export function Spacer(props: SpacerProps) {
  const direction = props.direction ?? "vertical";
  const size = props.size ?? "4";

  const baseStyle =
    direction === "vertical"
      ? { height: `var(--tw-space-${size}, 1rem)`, width: "100%" }
      : { width: `var(--tw-space-${size}, 1rem)`, height: "100%" };

  const style =
    typeof props.style === "string"
      ? props.style
      : { ...baseStyle, ...(props.style ?? {}) };

  return (
    <div
      class={
        twSpacer({
          direction,
          size,
        }) + (props.class ? ` ${props.class}` : "")
      }
      style={style}
      aria-hidden="true"
    />
  );
}
