import type { Accessor, JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { tv } from "https://esm.sh/tailwind-variants";

const twAvatar = tv({
  base: "inline-flex items-center justify-center overflow-hidden bg-gray-200 text-gray-600 font-bold rounded-full",
  variants: {
    size: {
      sm: "w-8 h-8 text-sm",
      md: "w-12 h-12 text-base",
      lg: "w-16 h-16 text-lg",
      xl: "w-24 h-24 text-xl",
    },
    border: {
      none: "",
      thin: "border border-gray-300",
      thick: "border-4 border-gray-500",
      primary: "border border-blue-500",
      danger: "border border-red-500",
    },
    shadow: {
      none: "",
      sm: "shadow-sm",
      md: "shadow-md",
      lg: "shadow-lg",
    },
  },
  defaultVariants: {
    size: "md",
    border: "none",
    shadow: "none",
  },
});

export type AvatarVariants = VariantProps<typeof twAvatar>;

export type AvatarProps = AvatarVariants & {
  src?: string;
  alt?: string;
  initials?: string;
  class?: string;
  style?: JSX.HTMLAttributes<HTMLSpanElement>["style"];
};

export function Avatar(props: AvatarProps) {
  return (
    <span
      style={props.style}
      class={
        twAvatar({
          size: props.size,
          border: props.border,
          shadow: props.shadow,
        }) + (props.class ? ` ${props.class}` : "")
      }
      aria-label={props.alt}
      role="img"
    >
      {props.src ? (
        <img
          src={props.src}
          alt={props.alt ?? ""}
          class="w-full h-full object-cover"
        />
      ) : (
        props.initials ?? props.alt?.[0] ?? "?"
      )}
    </span>
  );
}