import type { ToolContextProps } from "@neweb/api";
import type { editor } from "@/libs/monaco.ts";
import { monacoApi, monaco } from "@/libs/monaco.ts";
import { onMount } from "solid-js";
import { effect } from "solid-js/web";
import { newebSolidApp } from "../providers/solid/solid.context.ts";
import { createSignal } from "solid-js";

export const model = monacoApi.createModel(
  "",
  "typescript",
  monaco.Uri.parse("file:///main.tsx")
);
let monacoEditor: editor.IStandaloneCodeEditor | undefined;

function MonacoEditorInner() {
  const [theme] = newebSolidApp.theme;

  onMount(async () => {
    const example = await fetch("/src/editor/a.component.ts");
    example.text().then(text => {
      model.setValue(text);
    });
  });

  let containerRef: HTMLDivElement | undefined;
  let containerParentRef: HTMLDivElement | undefined;

  // Debounced Resize-Handler
  const handleResize = (e: ResizeObserverEntry[]) => {
    for (const entry of e) {
      if (monacoEditor) {
        monacoEditor.layout({
          width: Math.ceil(entry.target.clientWidth),
          height: Math.ceil(entry.target.clientHeight)
        }, true);
      }
    }
  };

  let resizeObserver: ResizeObserver;
  const container = <div ref={containerParentRef} class="w-full h-full overflow-hidden"><div ref={containerRef} class="w-full h-full neweb-editor-monaco" /></div>;

  effect(() => {
    if (containerRef) {
      if (!resizeObserver) {
        resizeObserver = new ResizeObserver(handleResize);
      }
      monacoEditor = monacoApi.create(containerRef, {
        model,
        fontSize: 14,
        tabSize: 2,
        theme: theme() === "dark" ? "vs-dark" : "vs-light",
      });
      resizeObserver.observe(containerParentRef);
    }
    return () => {
      monacoEditor?.dispose();
      resizeObserver?.disconnect();
    };
  });

  return container
}

const [monacoElement, setMonacoElement] = createSignal<HTMLDivElement | undefined>();
export default function NewebEditorMonaco(params: ToolContextProps) {
  if (!params.visible) return null;
  const [theme] = newebSolidApp.theme;

  effect(() => {
    if (theme() === "dark") {
      monacoEditor?.updateOptions({ theme: "vs-dark" });
    } else {
      monacoEditor?.updateOptions({ theme: "vs-light" });
    }
  });

  effect(() => {
    if (!monacoElement()) {
      setMonacoElement(MonacoEditorInner() as HTMLDivElement)
    }
  })

  return monacoElement();
}