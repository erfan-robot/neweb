import type { BaseComponentType, LayoutTypeDef } from "@editor";
import { createComponent, createSignal } from "solid-js";
import { render } from "solid-js/web";
import { renderLayout } from "./ui-components/index.ts";
import { findComponent, inject, input, Component } from "../../../engine/packages/component/index.ts";
import { Box, Text, List, Button } from "./ui-components/index.ts"

const initialLayout: LayoutTypeDef = {
  name: "myLayout",
  components: [],
};

const [layout, setLayout] = createSignal<LayoutTypeDef>(initialLayout);
const [selectedIndex, setSelectedIndex] = createSignal<number | null>(null);

function Hierarchy({ components, onSelect, selected }: { components: BaseComponentType[]; onSelect: (index: number) => void; selected: number | null; }) {
  return (
    <Box>
      <Text variant="h3" text="Komponenten"></Text>
      <List>
        {components.map((c, i) => (
          <Box
            style={{ cursor: "pointer", "font-weight": selected === i ? "bold" : "normal" }}
            onClick={() => onSelect(i)}
          >
            <Text text={c.type}></Text>
          </Box>
        ))}
      </List>
    </Box>
  );
}

function PropertyPanel({ schema, value, onChange }) {
  return (
    <div>
      <h3>Eigenschaften</h3>
      {Object.entries(schema.shape).map(([key, propSchema]) => {
        // Enum
        if (propSchema._def.typeName === "ZodEnum") {
          return (
            <label>
              {key}
              <select
                value={value[key] ?? ""}
                onInput={e => onChange({ ...value, [key]: e.currentTarget.value })}
              >
                {propSchema._def.values.map(opt => (
                  <option value={opt}>{opt}</option>
                ))}
              </select>
            </label>
          );
        }
        // Boolean
        if (propSchema._def.typeName === "ZodBoolean") {
          return (
            <label>
              {key}
              <input
                type="checkbox"
                checked={!!value[key]}
                onChange={e => onChange({ ...value, [key]: e.currentTarget.checked })}
              />
            </label>
          );
        }
        // String/Number
        if (propSchema._def.typeName === "ZodString" || propSchema._def.typeName === "ZodNumber") {
          return (
            <label>
              {key}
              <input
                type={propSchema._def.typeName === "ZodNumber" ? "number" : "text"}
                value={value[key] ?? ""}
                onInput={e => onChange({ ...value, [key]: e.currentTarget.value })}
              />
            </label>
          );
        }
        return null;
      })}
    </div>
  );
}

function Builder() {
  const [layout, setLayout] = createSignal<LayoutTypeDef>(initialLayout);
  const [selectedIndex, setSelectedIndex] = createSignal<number | null>(null);
  const [showAddModal, setShowAddModal] = createSignal(false);
  const [newComponent, setNewComponent] = createSignal<{ type: string; props: any }>({ type: "box", props: {} });

  function addComponent(comp) {
    setLayout(l => ({
      ...l,
      components: [...(l.components ?? []), comp]
    }));
    setShowAddModal(false);
    setNewComponent({ type: "box", props: {} });
  }

  function updateSelectedProps(newProps) {
    setLayout(l => {
      if (selectedIndex() === null) return l;
      const comps = [...(l.components ?? [])];
      comps[selectedIndex()] = { ...comps[selectedIndex()], props: newProps };
      return { ...l, components: comps };
    });
  }

  const selectedComponent = () =>
    selectedIndex() !== null ? layout().components[selectedIndex()] : null;

  return (
    <div style={{ display: "flex", gap: "2rem" }}>
      {/* Links: Hierarchie */}
      <Hierarchy
        components={layout().components}
        onSelect={setSelectedIndex}
        selected={selectedIndex()}
      />

      {/* Mitte: Live-Preview */}
      <div style={{ flex: 1, border: "1px solid #eee", padding: "1rem" }}>
        {renderLayout(layout())}
        <button onClick={() => setShowAddModal(true)}>＋ Komponente hinzufügen</button>
      </div>

      {/* Rechts: PropertyPanel */}
      <div style={{ minWidth: "300px" }}>
        {selectedComponent() && (
          <PropertyPanel
            schema={componentSchemas[selectedComponent().type]}
            value={selectedComponent().props ?? {}}
            onChange={updateSelectedProps}
          />
        )}
      </div>

      {/* Modal zum Hinzufügen */}
      {showAddModal() && (
        <div class="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div class="bg-white rounded shadow-lg p-6 min-w-[300px]">
            <h2 class="font-bold mb-2">Komponente hinzufügen</h2>
            <label>
              Typ:
              <select
                value={newComponent().type}
                onInput={e => setNewComponent(c => ({ ...c, type: e.currentTarget.value }))}
              >
                {Object.keys(componentSchemas).map(type => (
                  <option value={type}>{type}</option>
                ))}
              </select>
            </label>
            <PropertyPanel
              schema={componentSchemas[newComponent().type]}
              value={newComponent().props}
              onChange={props => setNewComponent(c => ({ ...c, props }))}
            />
            <div class="flex gap-2 mt-4">
              <button
                onClick={() => addComponent(newComponent())}
                class="bg-blue-500 text-white px-3 py-1 rounded"
              >
                Hinzufügen
              </button>
              <button onClick={() => setShowAddModal(false)} class="px-3 py-1">
                Abbrechen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

class BuilderComponent {
  renderTargetId = input("neweb.web.builder.path", { data: "builder" });
  logger = inject("logger");
  renderComponent = findComponent<{ onDestroy: () => void }>("neweb.web.render");
  cleanup: (() => void) | undefined

  onReady() {
    const component = createComponent(Builder, {});
    this.cleanup = render(
      () => component,
      document.getElementById(this.renderTargetId.data)!,
    );
    this.renderComponent.ref().onDestroy();
  }

  onDestroy() {
    if (this.cleanup) this.cleanup
  }
}

export default Component("neweb.ui.builder", BuilderComponent, { runtime: "web" });