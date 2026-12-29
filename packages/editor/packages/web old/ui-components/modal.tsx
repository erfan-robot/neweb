import type { Accessor, JSX } from "solid-js";
import type { VariantProps } from "https://esm.sh/tailwind-variants";
import { Show } from "solid-js";
import { tv } from "https://esm.sh/tailwind-variants";

const twOverlay = tv({
  base: "fixed inset-0 flex items-center justify-center transition-colors duration-200",
  variants: {
    overlay: {
      dark: "bg-black/40",
      light: "bg-white/40",
      blur: "backdrop-blur bg-black/30",
      none: "",
    },
  },
  defaultVariants: {
    overlay: "dark",
  },
});

const twModal = tv({
  base: "rounded shadow-lg w-full bg-white transition-all duration-200",
  variants: {
    size: {
      sm: "max-w-sm",
      md: "max-w-md",
      lg: "max-w-lg",
      xl: "max-w-xl",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export type ModalVariants = VariantProps<typeof twModal>;
export type OverlayVariants = VariantProps<typeof twOverlay>;

export type ModalProps = ModalVariants &
  OverlayVariants & {
    open: boolean;
    title?: string;
    children?: JSX.Element;
    footer?: JSX.Element;
    class?: string;
    overlayClass?: string;
    style?: JSX.HTMLAttributes<HTMLDivElement>["style"];
    overlayStyle?: JSX.CSSProperties | string;
    zIndex?: number;
    onClose?: () => void;
  };

export function Modal(props: ModalProps) {
  // ESC schließen
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") props.onClose?.();
  };

  // Klick auf Overlay schließen
  const handleOverlayClick = (e: MouseEvent) => {
    if (e.target === e.currentTarget) props.onClose?.();
  };

  return (
    <Show when={props.open}>
      <div
        class={
          twOverlay({ overlay: props.overlay }) +
          (props.overlayClass ? ` ${props.overlayClass}` : "")
        }
        style={
          typeof props.overlayStyle === "string"
            ? props.overlayStyle
            : {
              ...(props.overlayStyle ?? {}),
              ...(props.zIndex !== undefined
                ? { zIndex: Number(props.zIndex) }
                : {}),
            }
        }
        tabIndex={-1}
        onClick={handleOverlayClick}
        onKeyDown={handleKeyDown}
      >
        <div
          class={
            twModal({ size: props.size }) +
            (props.class ? ` ${props.class}` : "") +
            " " +
            (props.open
              ? "opacity-100 scale-100 translate-y-0"
              : "opacity-0 scale-95 translate-y-2 pointer-events-none")
          }
          style={props.style}
          tabIndex={0}
        >
          {props.title && (
            <div class="px-4 py-2 border-b font-bold">{props.title}</div>
          )}
          <div class="p-4">{props.children}</div>
          {props.footer && <div class="px-4 py-2 border-t">{props.footer}</div>}
        </div>
      </div>
    </Show>
  );
}