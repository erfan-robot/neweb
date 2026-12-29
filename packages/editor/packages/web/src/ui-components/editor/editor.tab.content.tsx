import type { JSX } from "solid-js";

export function NewebEditorAreaTabContent({ children }: { children: () => JSX.Element }) {
  return (
    <div class="flex flex-1 overflow-hidden">
      <div class="max-h-full max-w-full min-h-full min-w-full overflow-auto">
        {children()}
      </div>
    </div>
  );
}