import type { Hooks } from "@neweb/api";
import { inject, input, Component, rpc } from "@neweb/api";


class EditorConnection implements Hooks {
  value = input<string>("neweb.trpc.path", {
    data: "/trpc",
    scope: "app",
  });
  logger = inject("logger");
  getComponents = rpc("neweb.editor.component.reader@getComponents");
  getMethods = rpc("neweb.editor.component.reader@getMethods");

  async onReady() {
    this.logger.log(this.value.data);
    const components = await this.getComponents.call();
    const methods = await this.getMethods.call()
    this.logger.log(components);
    this.logger.log(methods);
  }
}

export default Component(EditorConnection, {
  name: "connection",
  namespace: {
    name: "neweb.editor",
  },
  runtime: "web",
});
