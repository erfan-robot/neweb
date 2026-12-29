import type { Accessor, JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { tv } from "https://esm.sh/tailwind-variants";

const twGrid = tv({
  base: "grid",
  variants: {
    columns: {
      "1": "grid-cols-1",
      "2": "grid-cols-2",
      "3": "grid-cols-3",
      "4": "grid-cols-4",
      "5": "grid-cols-5",
      "6": "grid-cols-6",
      "8": "grid-cols-8",
      "12": "grid-cols-12",
    },
    rows: {
      "1": "grid-rows-1",
      "2": "grid-rows-2",
      "3": "grid-rows-3",
      "4": "grid-rows-4",
      "6": "grid-rows-6",
      "12": "grid-rows-12",
    },
    gap: {
      "0": "gap-0",
      "1": "gap-1",
      "2": "gap-2",
      "4": "gap-4",
      "8": "gap-8",
      "12": "gap-12",
    },
    align: {
      start: "items-start",
      center: "items-center",
      end: "items-end",
      stretch: "items-stretch",
    },
    justify: {
      start: "justify-start",
      center: "justify-center",
      end: "justify-end",
      between: "justify-between",
      around: "justify-around",
      evenly: "justify-evenly",
    },
  },
  defaultVariants: {
    columns: "2",
    gap: "2",
  },
});

export type GridVariants = VariantProps<typeof twGrid>;

export type GridProps = GridVariants & {
  children?: JSX.Element;
  class?: string;
  style?: JSX.HTMLAttributes<HTMLDivElement>["style"];
};

export function Grid(props: GridProps) {
  return (
    <div
      class={
        twGrid({
          columns: props.columns,
          rows: props.rows,
          gap: props.gap,
          align: props.align,
          justify: props.justify,
        }) + (props.class ? ` ${props.class}` : "")
      }
      style={props.style}
    >
      {props.children}
    </div>
  );
}