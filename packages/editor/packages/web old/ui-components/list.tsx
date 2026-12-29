import type { Accessor, JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { tv } from "https://esm.sh/tailwind-variants";
import { Dynamic, For } from "solid-js/web";

const twList = tv({
  base: "",
  variants: {
    variant: {
      ul: "list-disc pl-6",
      ol: "list-decimal pl-6",
      none: "list-none pl-0",
    },
    spacing: {
      "0": "space-y-0",
      "1": "space-y-1",
      "2": "space-y-2",
      "4": "space-y-4",
    },
  },
  defaultVariants: {
    variant: "ul",
    spacing: "2",
  },
});

export type ListVariants = VariantProps<typeof twList>;

export type ListProps = ListVariants & {
  items?: string[];
  class?: string;
  style?: JSX.HTMLAttributes<HTMLElement>["style"];
  children?: JSX.Element; 
};

export function List(props: ListProps) {
  const variant = props.variant ?? "ul";
  const items = props.items ?? [];
  const spacing = props.spacing;

  const Tag = variant === "ol" ? "ol" : variant === "ul" ? "ul" : "div";

  return (
    <Dynamic
      component={Tag}
      class={
        twList({
          variant,
          spacing,
        }) + (props.class ? ` ${props.class}` : "")
      }
      style={props.style}
    >
      {props.children
        ? props.children
        : <For each={items}>{(item) => <li>{item}</li>}</For>
      }
    </Dynamic>
  );
}