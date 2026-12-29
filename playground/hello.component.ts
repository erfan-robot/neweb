import { Hooks, inject, input, Component, ChildComponent, onReady, findComponent } from "@neweb/api";

ChildComponent(() => {
  const logger = inject("logger");
  const username = input("hello.username", {
    data: "User"
  });

  onReady(() => {
    logger.log("Hello world", username.data);
  });
}, {
  name: "world",
  info: {
    type: "io"
  }
})

class HelloWorld implements Hooks {
  username = input("hello.username", {
    data: "User"
  });
  app = inject("app");
  logger = inject("logger");
  // childComponent = findComponent({ by: "name", name: "hello::select(world)" });
  childComponent = findComponent({ by: "type", type: "auto" });

  onReady() {
    this.logger.log("Hello", this.username.data);
    //this.logger.log("Child Component", this.childComponent);
  }
}

export default Component(HelloWorld, {
  name: "hello"
});