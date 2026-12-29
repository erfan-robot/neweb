import {
  inject,
  event,
  onDestroy,
  onReady,
  Component,
  registerMethod,
  rpc,
  onInit,
  findComponent,
} from "@neweb/api";

let result = false;
let clickCounter = 0;

registerMethod(() => {
  console.log("click", result);
  clickCounter++;
  return { success: true, clickCounter };
}, {
  name: "onClick",
  tools: {
    version: "1.0.0",
  }
})

function BComponent() {
  const logger = inject("logger");
  const config = inject("config");
  const click = event("a.click", { data: { foo: "bar" } });
  const tool = inject("tool");
  const library = inject("libraries");
  const cComponent = findComponent({
    by: "type",
    type: "ui",
  });

  const eventLogger = (data: unknown) => { logger.log(data) }
  const callClick = rpc("neweb.editor.b@onClick");

  onInit(() => {
    result = false;
    logger.log("bComponent initialized");
  });

  onReady(async () => {
    logger.log("hostMethods", tool?.hostMethods);
    logger.log("localMethods", tool?.localMethods);
    setTimeout(() => {
      logger.log("remoteMethods", tool?.remoteMethods);
      const a = cComponent.get("ContentBrowser::default");
      const contentBrowser = a ? ({
        settings: {
          landscape: "horizontal",
          isFocused: true,
        },
      }) : null;
      logger.log("ContentBrowser", contentBrowser);
    }, 1000)
    logger.log(click);
    const zod = library.get({
      name: "react",
      namespace: {
        name: "neweb.editor",
        package: "ui",
        version: "1.0.0"
      }
    });
    logger.warn("reactLib", zod);
    click.addListener(eventLogger);
    logger.log(config);
    logger.log(cComponent);
    result = true;
    logger.log("before");
    const context = callClick.callSync();
    logger.log("after");
    logger.log("callClick", context);
  })

  onDestroy(() => {
    click.removeListener(eventLogger);
  })
}

export default Component(BComponent, {
  name: "b",
  namespace: {
    name: "neweb.editor"
  },
  runtime: "web",
  groups: ["ui"],
  tools: {
    version: "1.0.0",
    isToolComponent: true
  }
});
