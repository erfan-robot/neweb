import type { NewebScene, LogType, MethodConfiguration, NewebTool } from "@neweb/api";
import { inject, onReady, onInit, Component, registerMethod, findComponent } from "@neweb/api";

const componentsLibrary: { [name: string]: { selector: string } | undefined } = {};
const methodsLibrary: { [name: string]: MethodConfiguration | undefined } = {};
let logs: LogType[] = [];
let rScene: NewebScene | undefined;
let rtool: NewebTool | undefined;

registerMethod(() => {
  return componentsLibrary;
}, {
  name: "getComponents",
  scope: "host",
});

registerMethod(() => {
  return methodsLibrary
}, {
  name: "getMethods",
  scope: "host",
});

registerMethod(() => {
  return rScene?.sceneDef.sceneDef;
}, {
  name: "getScene",
  scope: "host",
});

registerMethod((props) => {
  if (!props || typeof props !== "object" || !("color" in props) || typeof props.color !== "string" || !("text" in props) || typeof props.text !== "string") throw new TypeError("Expected color and text");
  return `<div style="background-color: ${props.color}">${props.text}</div>`;
}, {
  name: "getSourceCode",
  scope: "host",
  tools: {
    version: "1.0.0",
    params: {
      name: "createBox",
      type: "object",
      properties: {
        color: {
          name: "color",
          type: "string",
          variant: "color"
        },
        text: {
          name: "text",
          type: "string",
          variant: "text"
        }
      }
    },
    return: {
      name: "cool",
      type: "string",
      variant: {
        type: "script",
        language: "html"
      }
    }
  }
});

registerMethod(() => {
  return { name: "only from thread :-)" };
}, {
  name: "hidden",
  scope: "thread",
});

registerMethod(() => {
  const serilizedLogs: LogType[] = [];
  for (const log of logs) {
    serilizedLogs.push({
      create: log.create,
      from: {
        id: log.from.id,
        url: log.from.url,
        objectName: log.from.objectName
      }
    })
  }
  return serilizedLogs;
}, {
  name: "getLogs",
  scope: "host",
});

function ComponentReader() {
  const logger = inject("logger");
  const tool = inject("tool");
  const scene = inject("scene");
  const engine = findComponent({ by: "name", name: { name: "server", namespace: { name: "neweb.editor", package: "websocket" } } });

  onInit(() => {
    rtool = tool;
  })

  onReady(() => {
    if (!tool) return;
    for (const [name, component] of tool.toolFactory.components) {
      componentsLibrary[component.name] = {
        selector: name
      };
    }
    for (const [name, method] of tool.toolFactory.methods) {
      methodsLibrary[name] = method.config;
    }
    logs = tool.contextManager.log;
    logger.log(tool.config);
    logger.log(engine?.info);
    rScene = scene;
  })
}

export default Component(ComponentReader, {
  name: "reader",
  namespace: {
    name: "neweb.editor",
    package: "component"
  },
  tools: {
    version: "1.0.0",
    isToolComponent: true,
    editor: {
      inputs: [
        {
          name: "", type: "string", variant: {
            type: "date",
            format: "yy-mm-dd"
          }
        }
      ]
    },
  }
});