import type { NewebMetaInputMetaType, NewebToolsStringMeta, NewebToolsStringPrimitives, NewebToolsObjectMeta } from "@neweb/api";
import type { Accessor, JSX } from "solid-js";
import { createSignal, Match, Show, Switch } from "solid-js";
import { newebSolidApp } from "./../providers/solid/solid.context.ts";
import { For } from "solid-js";

function EditorResourceFormStringInput({ props, name, errorMessage }: { props: JSX.InputHTMLAttributes<HTMLInputElement>, name: string, errorMessage: string }) {
  return (
    <fieldset class="fieldset">
      <legend class="fieldset-legend">{props.placeholder ?? name}</legend>
      <label class="input input-sm validator">
        <input type="text" {...props} name={name} />
      </label>
      <p class="validator-hint text-sm">{errorMessage}</p>
    </fieldset>
  );
}

function EditorResourceFormStringInputPrimitives({ inputMeta, variant }: { inputMeta: Accessor<NewebToolsStringMeta>, variant: NewebToolsStringPrimitives }) {
  return <Switch>
    <Match when={variant === "text"}>
      <EditorResourceFormStringInput
        name={inputMeta().name}
        props={{
          type: "text",
          placeholder: inputMeta().label ?? inputMeta().name,
          required: !!inputMeta().required,
          value: inputMeta().default ?? inputMeta().label
        }}
        errorMessage={`${inputMeta().name} is required`}
      />
    </Match>
    <Match when={inputMeta().variant === "email"}>
      <EditorResourceFormStringInput
        name={inputMeta().name}
        props={{
          type: "email",
          placeholder: inputMeta().label ?? inputMeta().name,
          required: !!inputMeta().required,
          value: inputMeta().default ?? inputMeta().label
        }}
        errorMessage={`${inputMeta().name} must be a valid email`}
      />
    </Match>
    <Match when={inputMeta().variant === "password"}>
      <EditorResourceFormStringInput
        name={inputMeta().name}
        props={{
          type: "password",
          placeholder: inputMeta().label ?? inputMeta().name,
          required: !!inputMeta().required,
          value: inputMeta().default ?? inputMeta().label
        }}
        errorMessage={`${inputMeta().name} is required`}
      />
    </Match>
    <Match when={inputMeta().variant === "number"}>
      <EditorResourceFormStringInput
        name={inputMeta().name}
        props={{
          type: "number",
          placeholder: inputMeta().label ?? inputMeta().name,
          required: !!inputMeta().required,
          value: inputMeta().default ?? inputMeta().label
        }}
        errorMessage={`${inputMeta().name} is required`}
      />
    </Match>
    <Match when={inputMeta().variant === "color"}>
      <EditorResourceFormStringInput
        name={inputMeta().name}
        props={{
          type: "color",
          placeholder: inputMeta().label ?? inputMeta().name,
          required: !!inputMeta().required,
          value: inputMeta().default ?? inputMeta().label
        }}
        errorMessage={`${inputMeta().name} is required`}
      />
    </Match>
    <Match when={inputMeta().variant === "url"}>
      <EditorResourceFormStringInput
        name={inputMeta().name}
        props={{
          type: "url",
          placeholder: inputMeta().label ?? inputMeta().name,
          required: !!inputMeta().required,
          value: inputMeta().default ?? inputMeta().label
        }}
        errorMessage={`${inputMeta().name} is required`}
      />
    </Match>
    <Match when={inputMeta().variant === "ip"}>
      <EditorResourceFormStringInput
        name={inputMeta().name}
        props={{
          type: "url",
          placeholder: inputMeta().label ?? inputMeta().name,
          required: !!inputMeta().required,
          value: inputMeta().default ?? inputMeta().label
        }}
        errorMessage={`${inputMeta().name} is required`}
      />
    </Match>
    <Match when={inputMeta().variant === "tel"}>
      <EditorResourceFormStringInput
        name={inputMeta().name}
        props={{
          type: "tel",
          placeholder: inputMeta().label ?? inputMeta().name,
          required: !!inputMeta().required,
          value: inputMeta().default ?? inputMeta().label
        }}
        errorMessage={`${inputMeta().name} is required`}
      />
    </Match>
    <Match when={inputMeta().variant === "textarea"}>
      <textarea placeholder={inputMeta().label} required={!!inputMeta().required} class="input input-sm" />
    </Match>
  </Switch>;
}

export function EditorResourceFormString({ inputMeta }: { inputMeta: Accessor<NewebToolsStringMeta> }) {
  return (
    <Switch>
      <Match when={typeof inputMeta().variant === "string"}>
        <EditorResourceFormStringInputPrimitives inputMeta={inputMeta} variant={inputMeta().variant as NewebToolsStringPrimitives} />
      </Match>
      <Match when={inputMeta().variant === "email"}>
        <label class="input input-sm validator">
          <input type="email" placeholder="Type your email" />
        </label>
        <p class="validator-hint text-sm">Must be valid email</p>
      </Match>
      <Match when={inputMeta().variant === "textarea"}>
        <textarea placeholder="Type your message" class="input input-sm" />
      </Match>
    </Switch>

  );
}

export function EditorResourceFormObject({ inputMeta }: { inputMeta: Accessor<NewebToolsObjectMeta> }) {
  return (
    <For each={Object.entries(inputMeta().properties)}>
      {([key, value]) => (
        <EditorResourceForm inputMeta={() => value} />
      )}
    </For>
  );
}

export function EditorResourceForm({ inputMeta }: { inputMeta: Accessor<NewebMetaInputMetaType> }) {
  return (
    <Switch>
      <Match when={inputMeta().type === "string"}>
        <EditorResourceFormString inputMeta={inputMeta as Accessor<NewebToolsStringMeta>} />
      </Match>
      <Match when={inputMeta().type === "number"}>
        <input type="number" placeholder="Type a number" class="input" />
      </Match>
      <Match when={inputMeta().type === "boolean"}>
        <input type="checkbox" />
      </Match>
      <Match when={inputMeta().type === "object"}>
        <EditorResourceFormObject inputMeta={inputMeta as Accessor<NewebToolsObjectMeta>} />
      </Match>
    </Switch>
  );
}