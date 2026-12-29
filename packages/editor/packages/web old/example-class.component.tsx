import {
  Hooks,
  inject,
  input,
  event,
  Component,
} from "../../../engine/packages/component/index.ts";

class ExampleClassComponent implements Hooks {
  logger = inject("logger");

  onReady() {
    this.logger.log("onReady start");
  }

  onDestroy() {
    this.logger.log("onDestroy started");
    const { promise, resolve } = Promise.withResolvers<void>();
    setTimeout(() => {
      this.logger.log("onDestroy finished");
      resolve();
    }, 5000);

    return promise;
  }
}

export default Component(
  "example-class-component",
  ExampleClassComponent,
);
