import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog.tsx";
import type { ReactTool } from "../types/index.d.ts";

export function AddToolModal({
  open,
  onClose,
  tools,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  tools: ReactTool[];
  onSelect: (tool: ReactTool) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(open: boolean) => !open ? onClose() : undefined}>
      <DialogContent className="min-w-[320px]">
        <DialogHeader>
          <DialogTitle>Tool hinzufügen</DialogTitle>
          <DialogClose asChild>
            <button
              className="text-gray-500 hover:text-gray-700 absolute right-4 top-4"
              title="Schließen"
            ></button>
          </DialogClose>
        </DialogHeader>
        <ul>
          {tools.map(tool => (
            <li
              key={tool.id}
              className="flex items-center gap-2 px-2 py-2 rounded hover:bg-gray-100 cursor-pointer"
              onClick={() => onSelect(tool)}
            >
              {tool.icon}
              <span>{tool.name}</span>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}