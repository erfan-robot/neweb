import { Neweb } from "@neweb/runtime";

async function bootstrap() {
  const neweb = new Neweb();
  const scenePath = "./scenes/editor.scene.json";
  const sceneUrl = new URL(
    scenePath,
    globalThis.location.href,
  );
  if (!sceneUrl) {
    return;
  }
  (globalThis as any).neweb = neweb;
  const runner = await neweb.startFromUrl(sceneUrl);
  console.log("application shutted down", runner);
}

bootstrap();
