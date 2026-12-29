import { Neweb } from "@neweb/runtime";

async function bootstrap() {
  const neweb = new Neweb();
  const scenePath = "./playground.scene.json";
  const sceneUrl = new URL(scenePath, import.meta.url);
  (globalThis as any).neweb = neweb;
  console.log("loading playground scene");
  const runner = await neweb.startFromUrl(sceneUrl);
  if (runner.errors) {
    console.error("Failed to start editor:", runner.errors);
  } else {
    console.log("editor started successfully");
  }
  console.log("editor shutted down");
}

bootstrap();
