import type { JSX } from "solid-js";

export type TreeNode<T> = T & {
  children?: TreeNode<T>[];
};

export type TreeProps<T> = {
  nodes: TreeNode<T>[];
  selected?: number[] | null;
  onSelect?: (path: number[]) => void;
  renderLabel: (node: TreeNode<T>, path: number[], expanded: boolean) => JSX.Element;
  class?: string;
  style?: JSX.HTMLAttributes<HTMLUListElement>["style"];
};

export function Tree<T>(props: TreeProps<T>) {
  function renderNodes(nodes: TreeNode<T>[], path: number[] = []) {
    return (
      <ul class={"pl-2 " + (props.class ?? "")} style={props.style}>
        {nodes.map((node, i) => {
          const currentPath = [...path, i];
          const isSelected =
            props.selected &&
            props.selected.length === currentPath.length &&
            props.selected.every((v, idx) => v === currentPath[idx]);
          const [expanded, setExpanded] = [true, () => {}]; // Optional: Collapse/Expand-Logik

          return (
            <li>
              <div
                class={
                  "flex items-center rounded cursor-pointer select-none px-2 py-1 " +
                  (isSelected
                    ? "bg-blue-100 text-blue-900 font-bold"
                    : "hover:bg-blue-50")
                }
                onClick={() => props.onSelect?.(currentPath)}
              >
                {/* Optional: Collapse/Expand-Button */}
                {Array.isArray(node.children) && node.children.length ? (
                  <button
                    type="button"
                    class="mr-1 w-4 h-4 flex items-center justify-center text-xs text-blue-600 focus:outline-none"
                    // onClick={...}
                  >
                    ▼
                  </button>
                ) : null}
                {props.renderLabel(node, currentPath, expanded)}
              </div>
              {Array.isArray(node.children) && node.children.length
                ? renderNodes(node.children, currentPath)
                : null}
            </li>
          );
        })}
      </ul>
    );
  }

  return renderNodes(props.nodes);
}