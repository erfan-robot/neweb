import type { BaseComponentType } from "@editor";
import { For, Show } from "solid-js";

export type HierarchyProps = {
  components: BaseComponentType[];
  selected: number[] | null; // z.B. [2,1] für verschachtelte Auswahl
  onSelect: (path: number[]) => void;
  path?: number[]; // intern für Rekursion
};

export function Hierarchy(props: HierarchyProps) {
  const path = props.path ?? [];

  return (
    <ul style={{ "list-style": "none", "padding-left": path.length ? "1em" : 0 }}>
      <For each={props.components}>
        {(c, i) => {
          const currentPath = [...path, i()];
          const isSelected =
            props.selected &&
            props.selected.length === currentPath.length &&
            props.selected.every((v, idx) => v === currentPath[idx]);

          return (
            <li>
              <div
                style={{
                  cursor: "pointer",
                  "font-weight": isSelected ? "bold" : "normal",
                  background: isSelected ? "#e0e7ff" : "transparent",
                  padding: "0.25rem 0.5rem",
                  "border-radius": "4px",
                  "margin-bottom": "2px",
                }}
                onClick={() => props.onSelect(currentPath)}
              >
                {c.type}
              </div>
              <Show when={Array.isArray((c as any).children) && (c as any).children.length}>
                <Hierarchy
                  components={(c as any).children}
                  selected={props.selected}
                  onSelect={props.onSelect}
                  path={currentPath}
                />
              </Show>
            </li>
          );
        }}
      </For>
    </ul>
  );
}