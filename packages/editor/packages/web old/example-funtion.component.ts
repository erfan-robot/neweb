import {
  Hooks,
  inject,
  input,
  event,
  onDestroy,
  onReady,
  Component,
} from "../../../engine/packages/component/index.ts";

function ExampleFunctionComponent() {
  const logger = inject("logger");

  onReady(() => {
    logger.log("onReady start");
  });

  onDestroy(async () => {
    logger.log("onDestroy started");
    const { promise, resolve } = Promise.withResolvers<void>();
    setTimeout(() => {
      logger.log("onDestroy finished");
      resolve();
    }, 5000);

    return promise;
  });
}

export default Component(
  "example-function-component",
  ExampleFunctionComponent,
);
