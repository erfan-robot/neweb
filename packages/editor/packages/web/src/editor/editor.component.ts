import {
  Component,
  inject,
  onReady,
  onDestroy,
  input,
  registerMethod,
  CreateResource,
} from "@neweb/api";
import { RenderEditor } from "./../ui-components/editor/editor.tsx";
import contentBrowserTool from "./../ui-components/tools/neweb.editor.content.browser.tool.tsx";
import detailTool from "../ui-components/tools/neweb.editor.detail.tool.tsx";
//import erudaTool from "./../ui-components/tools/neweb.editor.eruda.tool.tsx";
//import vConsoleTool from "./../ui-components/tools/neweb.editor.vconsole.tool.tsx";
import monacoEditorTool from "./../ui-components/tools/neweb.editor.monaco.tool.tsx";
import terminalTool from "./../ui-components/tools/neweb.editor.terminal.tool.tsx";
import { createSolidUiComponentManager } from "../libs/updateable-components.ts";

CreateResource({
  name: "cool",
  tools: {
    version: "1.0.0",
    editor: {
      type: "string",
      name: "cool",
      variant: {
        type: "script",
        language: "typescript-react",
        scriptType: {
          type: "function",
          transform: {
            input: {
              "hallo": {
                from: "null",
                to: "string"
              }
            },
            output: {
              "cool": {
                from: "string",
                to: "number"
              }
            }
          }
        }
      },
      description: "mega cooles ding sage ich euch :-)",
      enum: ["select one", "select two"],
    }
  },
  scope: "app"
})

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

registerMethod((params) => {
  if (!params || typeof params !== "object" || !("name" in params) || typeof params.name !== "string") throw new TypeError("Expected greeting name");
  return `hallo ${params.name}`;
}, {
  name: "Hallo Pawel",
  scope: "client",
  runtime: "web",
  tools: {
    version: "1.0.0",
    params: {
      name: "greeting",
      type: "object",
      properties: {
        name: {
          name: "name",
          type: "string",
          variant: "email"
        }
      }
    }
  }
})

registerMethod((params) => {
  if (!params || typeof params !== "object") throw new TypeError("Expected tool parameters");
  const color = "color" in params && typeof params.color === "string" ? params.color : undefined;
  const age = "age" in params && (typeof params.age === "number" || typeof params.age === "string") ? params.age : undefined;
  return `<div style="background-color: ${color}; width: 100px; height: 100px;">${age}</div>`;
}, {
  name: "Get Tool",
  scope: "both",
  tools: {
    version: "1.0.0",
    params: {
      name: "toolObject",
      type: "object",
      properties: {
        color: {
          name: "color",
          type: "string",
          default: "#ff0000",
          variant: "color"
        },
        age: {
          name: "age",
          type: "string",
          variant: "number",
          default: "42"
        }
      }
    },
    return: {
      name: "htmlElement",
      type: "string",
      variant: {
        type: "script",
        language: "html"
      }
    }
  }
});

function NewebEditorComponent() {
  const targetId = input("neweb.editor.targetId", { data: "solid" });
  const logger = inject("logger");
  const tool = inject("tool");
  let dispose = () => { };

  onReady(() => {
    (globalThis as any).tool = tool;
    let id = Date.now();
    tool?.addTool({
      id: id,
      name: "Content Browser",
      icon: "📁",
      areas: ["general", "main", "mainDetail", "select"],
      framework: "solid",
      manager: createSolidUiComponentManager(contentBrowserTool),
    });
    id++;
    tool?.addTool({
      id,
      name: "Detail",
      icon: "🔦",
      areas: ["select", "general"],
      framework: "solid",
      manager: createSolidUiComponentManager(detailTool),
    });
    id++;
    tool?.addTool({
      id,
      name: "Terminal",
      icon: ">",
      areas: ["mainDetail"],
      framework: "solid",
      manager: createSolidUiComponentManager(terminalTool),
    });
    /* id++;
    tool?.addTool({
      id,
      name: "Eruda Inspector",
      icon: "🖥️",
      areas: ["mainDetail"],
      framework: "solid",
      manager: createSolidUiComponentManager(erudaTool),
    });
    id++;
    tool?.addTool({
      id,
      name: "vConsole",
      icon: "🖥️",
      areas: ["mainDetail"],
      framework: "solid",
      manager: createSolidUiComponentManager(vConsoleTool),
    }); */
    id++;
    tool?.addTool({
      id,
      name: "Code",
      icon: "💻",
      areas: ["main"],
      framework: "solid",
      manager: createSolidUiComponentManager(monacoEditorTool),
    });

    dispose = RenderEditor(tool!, targetId.data);
  });

  onDestroy(async () => {
    logger.log("Destroying Neweb Editor");
    delay(1000);
    await dispose();
    delay(400);
    logger.log("Destroyed");
  });
}

export default Component(NewebEditorComponent, {
  name: "editor",
  runtime: "web",
  namespace: {
    name: "neweb.editor",
  },
  tools: {
    version: "1.0.0",
    isToolComponent: true,
  }
});
