import { Neweb } from "@neweb/runtime";

async function bootstrap() {
  const neweb = new Neweb();
  const scenePath = "./scenes/editor.scene.json";
  const sceneUrl = new URL(
    scenePath,
    import.meta.url,
  );
  console.log("editor started");
  (globalThis as any).neweb = neweb;
  const runner = await neweb.startFromUrl(sceneUrl);
  console.log("editor shutted down", runner);
}

bootstrap();
