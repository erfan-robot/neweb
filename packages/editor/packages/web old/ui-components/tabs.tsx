import type { Accessor, JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { createSignal } from "solid-js";
import { tv } from "https://esm.sh/tailwind-variants";


const twTabs = tv({
  base: "flex border-b",
  variants: {
    size: {
      sm: "text-sm",
      md: "text-base",
      lg: "text-lg",
    },
    variant: {
      underline: "",
      pills: "rounded-t",
    },
  },
  defaultVariants: {
    size: "md",
    variant: "underline",
  },
});

export type TabItem = {
  label: string;
  key?: string;
  disabled?: boolean;
};

export type TabsVariants = VariantProps<typeof twTabs>;

export type TabsProps = TabsVariants & {
  tabs: TabItem[];
  value?: string;
  onChange?: (key: string) => void;
  class?: string;
  style?: JSX.HTMLAttributes<HTMLDivElement>["style"];
};

export function Tabs(props: TabsProps) {
  const [active, setActive] = createSignal(props.value ?? props.tabs[0]?.key ?? "0");

  function handleTabClick(key: string, disabled?: boolean) {
    if (disabled) return;
    setActive(key);
    props.onChange?.(key);
  }

  return (
    <div
      class={
        twTabs({
          size: props.size,
          variant: props.variant,
        }) + (props.class ? ` ${props.class}` : "")
      }
      style={props.style}
    >
      {props.tabs.map((tab, i) => (
        <button
          type="button"
          class={
            "px-4 py-2 -mb-px border-b-2 transition-colors " +
            (active() === (tab.key ?? String(i))
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-500") +
            (tab.disabled ? " opacity-50 cursor-not-allowed" : "")
          }
          disabled={tab.disabled}
          onClick={() => handleTabClick(tab.key ?? String(i), tab.disabled)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}