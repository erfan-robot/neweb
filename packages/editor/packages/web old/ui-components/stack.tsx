import type { Accessor, JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { tv } from "https://esm.sh/tailwind-variants";

// tailwindcss safelist: gap-0 gap-1 gap-2 gap-3 gap-4 gap-5 gap-6 gap-7 gap-8 gap-9 gap-10 gap-11 gap-12
// Gap-Varianten von 0 bis 12
const gapVariants = {
  "0": "gap-0",
  "1": "gap-1",
  "2": "gap-2",
  "3": "gap-3",
  "4": "gap-4",
  "5": "gap-5",
  "6": "gap-6",
  "7": "gap-7",
  "8": "gap-8",
  "9": "gap-9",
  "10": "gap-10",
  "11": "gap-11",
  "12": "gap-12",
};

const twStack = tv({
  base: "flex",
  variants: {
    direction: {
      row: "flex-row",
      column: "flex-col",
    },
    gap: gapVariants,
    align: {
      start: "items-start",
      center: "items-center",
      end: "items-end",
      stretch: "items-stretch",
      baseline: "items-baseline",
    },
    justify: {
      start: "justify-start",
      center: "justify-center",
      end: "justify-end",
      between: "justify-between",
      around: "justify-around",
      evenly: "justify-evenly",
    },
    wrap: {
      wrap: "flex-wrap",
      nowrap: "flex-nowrap",
      reverse: "flex-wrap-reverse",
    },
  },
  defaultVariants: {
    direction: "column",
    gap: "2",
  },
});

export type StackVariants = VariantProps<typeof twStack>;

export type StackProps = StackVariants & {
  children?: JSX.Element;
  class?: string;
  style?: JSX.HTMLAttributes<HTMLDivElement>["style"];
};

export function Stack(props: StackProps) {
  return (
    <div
      class={
        twStack({
          direction: props.direction,
          gap: props.gap,
          align: props.align,
          justify: props.justify,
          wrap: props.wrap,
        }) + (props.class ? ` ${props.class}` : "")
      }
      style={props.style}
    >
      {props.children}
    </div>
  );
}
