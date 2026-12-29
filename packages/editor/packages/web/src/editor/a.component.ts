import type { Logger  } from "@neweb/api";
import { inject, event, onDestroy, onReady, Component, rpc, onInit, ChildComponent, findComponent } from "@neweb/api";

let loggerObject: Logger;

function exampleFunction() {
  loggerObject?.log("Example function called");
}

ChildComponent(exampleFunction, {
  name: "example",
  groups: ["html"]
})

function AComponent() {
  const logger = inject("logger");
  const click = event("a.click", { data: { foo: "bar" } });
  const callb = rpc("neweb.editor.b@onClick");
  const eventLogger = (data: unknown) => { logger.log(data) };

  onInit(() => {
    loggerObject = logger;
  });

  onReady(async () => {
    logger.log(click);
    click.addListener(eventLogger);
    const result = await callb.call();
    logger.log("callb", result);
  })

  onDestroy(() => {
    click.removeListener(eventLogger);
  })
}

export default Component(AComponent, {
  name: "a",
  runtime: "web",
  namespace: {
    name: "neweb.editor",
  },
  tools: {
    version: "1.0.0",
    editor: {
      inputs: [{
        name: "a.input.path",
        type: "string",
      }]
    },
  },
  groups: ["ui"],
});
