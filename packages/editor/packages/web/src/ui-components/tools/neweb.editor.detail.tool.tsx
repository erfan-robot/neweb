import type { SerializedMethod, ToolContextProps, ToolContextSelectedItem, UUIDDef } from "@neweb/api";
import { newebSolidApp } from "./../providers/solid/solid.context.ts";
import { EditorResourceForm } from "./../editor/edtor.resource.form.tsx";
import { Show } from "solid-js/web";
import { Match, Switch, createSignal } from "solid-js";

function NoItemSelected() {
  return <div class="flex w-full h-full items-center justify-center gap-2">
    <span class="italic">Kein Element ausgewählt</span>
  </div>;
}

const [result, setResult] = createSignal<unknown>();

async function callFunction(method: SerializedMethod, engineId: UUIDDef, params?: unknown) {
  const [newebTool] = newebSolidApp.newebTool;
  // Call the method with the appropriate parameters
  newebTool().logger.log("Calling method:", method.name);
  const callResult = await newebTool().callMethod(method, engineId, params);
  setResult(callResult);
}

function MethodDetailWithoutTool({ method }: { method: () => ToolContextSelectedItem<SerializedMethod> }) {
  const [theme] = newebSolidApp.theme;
  return (
    <div >
      <div class="card card-s w-full shadow-sm hover:shadow-lg transition-shadow duration-300">
        <div class="card-body">
          <div class="card-title text-sm flex-col items-start max-w-full">
            <div class="w-full overflow-hidden truncate">component: {method().data.component}</div>
            <div class="w-full overflow-hidden truncate">selector: {method().data.selector}</div>
            <div class="w-full overflow-hidden truncate">name: {method().name}</div>
          </div>
          <div class="text-xs">params: {JSON.stringify(method().data.params)}</div>
          <div class="text-xs">Return Type: {JSON.stringify(method().data.returnType)}</div>
          <div class="card-action">
            <button type="button" class="btn btn-xs btn-block btn-accent" on:click={() => callFunction(method().data, method().engineId, {})}>
              call
            </button>
          </div>
        </div>
      </div>
      <Show when={result()} >
        <div class="mockup-code w-full" data-theme={theme()}>
          <pre class="text-wrap"><code>{JSON.stringify(result(), null, 2)}</code></pre>
        </div>
      </Show>
    </div>
  );
}

function MethodDetail({ focusedItem }: { focusedItem: () => ToolContextSelectedItem<SerializedMethod> | undefined }) {
  const [theme] = newebSolidApp.theme;
  return (
    <Show when={focusedItem()}>
      {
        (method) =>
          <div class="flex flex-col p-2 gap-2">
            <Show when={method().data?.tools} fallback={<MethodDetailWithoutTool method={method} />}>
              {(tool) => (
                <form class="flex flex-col gap-2" on:submit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  // Zugriff auf einzelne Felder:
                  const value = formData.get("feldname");
                  // Oder als Objekt:
                  const params = Object.fromEntries(formData.entries());
                  callFunction(method().data, method().engineId, params);
                }}>
                  <div class="card card-s w-full shadow-sm hover:shadow-lg transition-shadow duration-300">
                    <div class="card-body">
                      <div class="card-title text-sm flex-col items-start">
                        <div class="w-full overflow-hidden truncate">component: {method().data.component}</div>
                        <div class="w-full overflow-hidden truncate">selector: {method().data.selector}</div>
                        <div class="w-full overflow-hidden truncate">name: {method().name}</div>
                        <div class="w-full overflow-hidden truncate">version: {tool().version}</div>
                      </div>
                      <div class="text-xs">
                        <span class="font-bold">Params</span>
                        <div>
                          <Show when={tool().params}>
                            <EditorResourceForm inputMeta={() => tool().params} />
                          </Show>
                        </div>
                      </div>
                      <div class="text-xs">Return Type: {JSON.stringify(tool().return)}</div>
                      <div class="card-action">
                        <button type="submit" class="btn btn-xs btn-block btn-accent">
                          call
                        </button>
                      </div>
                    </div>
                  </div>
                  <Show when={result()} >
                    <Switch fallback={<div class="card card-s w-full shadow-sm hover:shadow-lg transition-shadow duration-300">
                      <div class="card-body">
                        <div class="p-4" >
                          <pre class="text-wrap"><code data-theme={theme()}>{JSON.stringify(result(), null, 2)}</code></pre>
                        </div>
                      </div>
                    </div>}>
                      <Match when={tool().return.type === "string"}>
                        <div class="card card-s w-full shadow-sm hover:shadow-lg transition-shadow duration-300">
                          <div class="card-body">
                            <div class="p-4" innerHTML={result() as string} ></div>
                          </div>
                        </div>
                      </Match>
                    </Switch>
                  </Show>
                </form>
              )}
            </Show>
          </div>
      }
    </Show >
  );
}

function SchemaDetail({ focusedItem }: { focusedItem: () => ToolContextSelectedItem | undefined }) {
  return (
    <div class="flex flex-col p-2 gap-2">
      <div class="font-bold">{focusedItem()?.name ?? "Ohne Namen"}</div>
      <div class="text-xs shadow-xl">Type: {focusedItem()?.type}</div>
    </div>
  );
}

export default function NewebEditorDetailTool(params: ToolContextProps) {
  if (!params?.visible) return null;
  const [focusedItem] = newebSolidApp.focusedItem;

  // Anzeige des ausgewählten Items
  return <Show when={focusedItem()} fallback={<NoItemSelected />}>
    <div class="flex max-w-full max-h-full w-full h-full flex-col p-2 gap-2">
      <div class="text-xs w-full">
        <div class="w-full overflow-hidden truncate">Type: {focusedItem()?.type}</div>
        <div class="w-full overflow-hidden truncate">{focusedItem()?.name}</div>
      </div>
      <Switch fallback={<SchemaDetail focusedItem={focusedItem} />}>
        <Match when={focusedItem()?.type === "method"}>
          <MethodDetail focusedItem={focusedItem as () => ToolContextSelectedItem<SerializedMethod>} />
        </Match>
      </Switch>
    </div>
  </Show>;
}