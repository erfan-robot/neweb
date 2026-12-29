import {
  Hooks,
  inject,
  input,
  event,
  Component,
} from "../../../engine/packages/component/index.ts";
import { tv } from "https://esm.sh/tailwind-variants";

const twButton = tv({
  base: "px-4 py-2 font-bold",
  variants: {
    intent: {
      primary: "bg-blue-500 text-white",
      secondary: "bg-gray-200 text-black",
    },
    size: {
      sm: "text-sm",
      lg: "text-lg",
    },
  },
  defaultVariants: {
    intent: "primary",
    size: "sm",
  },
});

class ExampleComponent implements Hooks {
  value = input<string>("neweb.web.button.value", {
    data: "Button",
    scope: "app",
  });
  variant = input<string>("neweb.web.button.variant", {
    data: twButton(),
    scope: "app",
  });
  app = inject("app");
  logger = inject("logger");
  save = event<string>("@save", "thread");

  onReady() {
    this.logger.log(this.value);
  }
}

export default Component("neweb.example", ExampleComponent);
