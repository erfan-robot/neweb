import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu.tsx";
import type { Signal } from "solid-js";
import type { SolidToolArea } from "./../providers/solid/index.d.ts";

import { newebSolidApp } from "./../providers/solid/solid.context.ts";

export function AddToolPopup({
  openSignal,
  area,
}: {
  openSignal: Signal<boolean>;
  area: SolidToolArea;
}) {
  const [open, setOpen] = openSignal;
  const [newebTool] = newebSolidApp.newebTool;
  return (
    <DropdownMenu open={open()} onOpenChange={(open) => {
      setOpen(open);
      if (!open) {
        // Fokus zurück auf Button
        document.getElementById("add-tool-trigger")?.focus();
      }
    }}>
      <DropdownMenuTrigger>
        <button class="btn btn-square btn-ghost btn-s" type="button" onClick={() => setOpen(true)}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="inline-block h-5 w-5 stroke-current"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z"></path> </svg>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent class="menu bg-base-200 border-base-300 min-w-[220px]">
        {newebTool()?.toolsList.filter((tool) => tool.areas?.includes(area.type)).map(tool => (
          <DropdownMenuItem
            accessKey={tool.name}
            class="flex items-center gap-2"
            on:click={() => {
              newebTool()?.addToolInArea(area.key, tool.id, <div class="px-2 flex items-center gap-1 flex-nowrap"><span class="size-[1rem]">{tool.icon}</span><span class="text-nowrap truncate">{tool.name}</span></div>);
            }}
          >
            {tool.icon}
            <span>{tool.name}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}