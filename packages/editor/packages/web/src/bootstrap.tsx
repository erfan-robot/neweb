import { Neweb } from "@neweb/runtime";
import { Show } from "solid-js";
import { createSignal, onMount, onCleanup } from "solid-js";
import { render } from "solid-js/web";

export const scenePath = `${import.meta.dirname ?? "."}/scenes/editor.scene.json`;
type RunningState = "loading" | "running" | "stopped";

function bootstrap() {
  const neweb = new Neweb();
  const sceneUrl = new URL(scenePath, globalThis.location.href);
  if (!sceneUrl) {
    return;
  }
  (globalThis as unknown as { neweb: Neweb }).neweb = neweb;
  const runner = neweb.startFromUrl(sceneUrl);
  return { runner, url: sceneUrl, loaded: neweb.loaded, stop: neweb.shutDown.bind(neweb) };
}

let dispose: (() => void) | undefined;

if ((import.meta as unknown as any).hot) {
  (import.meta as unknown as any).hot.accept(() => {
    // Optional: Hier kannst du etwas tun, wenn ein Modul neu geladen wird
  });
  (import.meta as unknown as any).hot.dispose(() => {
    // Hier wird auf HMR-Reload gehört!
    if (dispose) dispose(); // Solid-Dispose aufrufen
  });
}

function LoadingScreen({ status, fileName }: { status: () => RunningState, fileName: () => string | null }) {
  return <div class="fixed inset-0 flex items-center justify-center bg-gradient-to-br from-base-50 to-base-100">
    {/* Info-Bereich oben rechts */}
    {status() === "loading" ? (
      <div class="absolute top-6 right-8">
        <div class="bg-base-100 border border-base-200 shadow-lg rounded-lg px-5 py-3 flex flex-row items-center gap-3" style={{ "max-width": "320px" }}>
          <span class="text-xs text-base-600 font-mono break-all">loading: {fileName()}</span>
          <svg class="animate-spin h-8 w-8 text-base-400" viewBox="0 0 24 24">
            <circle
              class="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              stroke-width="4"
              fill="none"
            />
            <path
              class="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
            />
          </svg>
        </div>
      </div>
    ) : null}
    {/* Hauptinhalt */}
    <div class="flex flex-col items-center">
      <div class="text-3xl font-bold mb-2">Neweb Editor</div>
      <div class="text-base-500 text-lg">
        {status() === "loading" && (
          <span>loading...</span>
        )}
        {status() === "stopped" && (
          <span class="text-error">Neweb gestoppt.</span>
        )}
      </div>
    </div>
    {/* Powered by Neweb unten */}
    <div class="absolute bottom-6 left-0 w-full flex justify-center">
      <span class="text-xs text-base-400">Powered by Neweb</span>
    </div>
  </div>
};


function StartingNeweb() {
  const [status, setStatus] = createSignal<RunningState>("loading");
  const [fileName, setFileName] = createSignal<string | null>(null);
  const result = bootstrap();

  onCleanup(() => {
    if (result?.stop) {
      result.stop().then(() => {
        console.log("Neweb stopped");
      });
    }
  });

  // Bootstrap und Runner-Status
  // (SolidJS: nur einmal beim Mount ausführen)
  onMount(() => {
    let theme = localStorage.getItem("neweb-theme");
    if (!theme) {
      localStorage.setItem("neweb-theme", "dark");
      theme = "dark";
    }
    document.documentElement.setAttribute("data-theme", theme);
    if (result) {
      setFileName(result.url.pathname.split("/").pop());
      result.loaded.then((loaded) => {
        if (loaded) {
          setStatus("running");
        } else {
          setStatus("stopped");
        }
      });
      result.runner.then((data) => {
        if (typeof data !== "function") {
          console.log("Neweb runner data:", data);
        }
        setStatus("stopped");
      });
    }
  });


  return <Show when={status() !== "running"}>
    <LoadingScreen status={status} fileName={fileName} />
  </Show>;
}

dispose = render(() => <StartingNeweb />, document.getElementById("root"));