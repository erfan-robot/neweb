import { inject, Component, registerMethod, Logger, rpc, onReady } from "@neweb/api";
import { newebPath } from "@neweb/editor";

let logger: Logger | undefined;
registerMethod(async () => {
  try {
    const generateSceneSpec = new Deno.Command(Deno.execPath(), {
      args: [
        "-A",
        "npm:ts-json-schema-generator",
        "--tsconfig",
        `${import.meta.dirname}/tsconfig.spec-generator.json`,
        "--path",
        `${newebPath.def}/scene.def.ts`,
        "--type",
        "SceneDef",
        "--out",
        `${newebPath.specs}/scene.specs.json`,
      ],
      stdin: "piped",
      stdout: "piped",
    });
    const process = generateSceneSpec.spawn();
    const status = await process.status;
    if (status.success) {
      logger?.log("scene spec generated");
      return "scene spec generated";
    } else {
      logger?.log("running createSceneSpec failed", status.code, status.signal);
    }
  } catch (e) {
    logger?.warn("running createSceneSpec failed", e);
  }
}, {
  runtime: "deno",
  name: "createSceneSpec",
  tools: {
    version: "1.0.0",
    return: {
      type: "string",
      name: "SpecGenerated",
    }
  }
})

registerMethod(async () => {
  try {
    const generateResourceSpec = new Deno.Command(Deno.execPath(), {
      args: [
        "-A",
        "npm:ts-json-schema-generator",
        "--tsconfig",
        `${import.meta.dirname}/tsconfig.spec-generator.json`,
        "--path",
        `${newebPath.def}/resource.data.def.ts`,
        "--type",
        "ResourceDataDef",
        "--out",
         `${newebPath.specs}/resource.specs.json`,
      ],
      stdin: "piped",
      stdout: "piped",
    });
    const process = generateResourceSpec.spawn();
    await process.status;
    logger?.log("resource spec generated");
    return "resource spec generated";
  } catch (e) {
    logger?.warn("running createResourceSpec failed", e);
  }
}, {
  runtime: "deno",
  name: "createResourceSpec",
  scope: "host"
})

function SpecGenrator() {
  const rlogger = inject("logger");
  const createSceneSpec = rpc({
    method: "createSceneSpec",
    component: "generator",
    namespace: {
      name: "neweb.editor.spec"
    }
  })

  onReady(async () => {
    logger = rlogger;
    await createSceneSpec.call();
    logger.log("das ist doch mega");
  })
}

export default Component(SpecGenrator, {
  name: "generator",
  namespace: {
    name: "neweb.editor",
    package: "spec"
  },
  runtime: "deno",
});
