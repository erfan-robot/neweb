import { inject, event, onDestroy, onReady, Component, rpc, onInit } from "@neweb/api";


function OffscreenComponent() {
  const logger = inject("logger");
  const click = event("a.click", { data: { foo: "bar" } });
  const libraries = inject("libraries");
  const callb = rpc("neweb.editor.b@onClick");
  const tool = inject("tool");
  const eventLogger = (data: unknown) => { logger.log(data) }
  let interval: ReturnType<typeof setInterval>;

  onInit(() => {
    logger.log("AComponent initialized");
  });

  onReady(async () => {
    logger.log("AComponent ready", tool);
    const zod = libraries.get("zod.zod");
    logger.warn("Zod:", zod);
    click.addListener(eventLogger);
    interval = setInterval(() => {
      callb.call();
    }, 10000);
  })

  onDestroy(() => {
    clearInterval(interval);
    logger.log("AComponent destroyed");
  })
}

export default Component(OffscreenComponent, {
  name: "offscreen",
  namespace: {
    name: "neweb.editor",
  },
  groups: ["ui"],
});
