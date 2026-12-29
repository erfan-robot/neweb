import type {
  NamespaceDef,
  NewebTool,
  SerializedMethod,
  ToolContextProps,
  ToolContextSelectedItem,
  ToolContextSelectedItemType,
  UUIDDef
} from "@neweb/api";
import type { JSX } from "solid-js";
import { newebSolidApp } from "./../providers/solid/solid.context.ts";
import { createSignal, For, Show } from "solid-js";
import {
  PlusIcon,
  Cpu,
  Parentheses,
  Clapperboard,
  CookingPot,
  Hammer,
  FileJson2,
  HardDrive,
  FileQuestionMark,
  FolderClosed,
  FolderOpen
} from "lucide-solid";
import { createStore } from "solid-js/store";
import { effect } from "solid-js/web";

type BrowsableContextType =
  | "components"
  | "methods"
  | "resourceDatas"
  | "resourceDefinitions"
  | "resources"
  | "scenes"
  | "tools";

const browsableContextList: BrowsableContextType[] = [
  "components",
  "methods",
  "resourceDatas",
  "resourceDefinitions",
  "resources",
  "scenes",
  "tools",
];

function getTypeIcon(type: BrowsableContextType) {
  switch (type) {
    case "components":
      return <span class="filter grayscale"><Cpu class="size-[1rem]" /></span>;
    case "resourceDatas":
      return <span class="filter grayscale"><FileJson2 class="size-[1rem]" /></span>;
    case "resourceDefinitions":
      return <span class="filter grayscale"><CookingPot class="size-[1rem]" /></span>;
    case "scenes":
      return <span class="filter grayscale"><Clapperboard class="size-[1rem]" /></span>;
    case "methods":
      return <span class="filter grayscale"><Parentheses class="size-[1rem]" /></span>;
    case "resources":
      return <span class="filter grayscale"><HardDrive class="size-[1rem]" /></span>;
    case "tools":
      return <span class="filter grayscale"><Hammer class="size-[1rem]" /></span>;
    default:
      return <span class="filter grayscale"><FileQuestionMark class="size-[1rem]" /></span>;
  }
}


// List-Ansicht mit Folder-Toggle

interface MenuItemType {
  name: string;
  icon: () => JSX.Element;
  open?: () => boolean;
  selectItem?: (item: MenuItemType) => void;
  namespace?: NamespaceDef;
  type: ToolContextSelectedItemType;
  children?: MenuItemType[];
}

type SolidMenuItemMap = Record<BrowsableContextType, MenuItemType>;

// Hauptmenü-Signale
const [menuItems, setMenuItems] = createStore<SolidMenuItemMap>({
  components: {
    name: "Components",
    icon: () => getTypeIcon("components"),
    type: "component"
  },
  methods: {
    name: "Methods",
    icon: () => getTypeIcon("methods"),
    type: "method"
  },
  resourceDatas: {
    name: "Resource Data",
    icon: () => getTypeIcon("resourceDatas"),
    type: "resourceData"
  },
  resourceDefinitions: {
    name: "Resource Definitions",
    icon: () => getTypeIcon("resourceDefinitions"),
    type: "resourceDefinition"
  },
  resources: {
    name: "Resources",
    icon: () => getTypeIcon("resources"),
    type: "resourceDefinition"
  },
  scenes: {
    name: "Scenes",
    icon: () => getTypeIcon("scenes"),
    type: "scene"
  },
  tools: {
    name: "Tools",
    icon: () => getTypeIcon("tools"),
    type: "tool"
  }
});

function MenuItem({ item }: { item: MenuItemType }) {
  return (
    <li class="w-full">
      <button type="button" on:click={() => item.selectItem?.(item)} class="overflow-hidden truncate">
        {item.icon()}
        <div class="text-nowrap overflow-hidden truncate">
          {item.name}
        </div>
      </button>
    </li>
  );
}

// Rekursive Menü-Komponente
function MenuList({ items }: { items: MenuItemType[] }) {
  const [menuItems, setMenuItems] = createStore(items);

  function toggleOpen(index: number) {
    setMenuItems(index, "open", (v) => !v);
  }

  const checkOpen = (item: MenuItemType) => {
    return typeof item.open === "function" ? !item.open() : item.open;
  }

  return (
    <ul class="menu rounded-box flex-1 w-full">
      <For each={menuItems}>
        {(item, i) =>
          item.children ? (
            <li class={"max-w-full neweb-content-browser-type-" + item.type}>
              <details open={checkOpen(item)}
                class="w-full flex flex-col">
                <summary>
                  <div class="flex gap-1 items-center max-w-full overflow-x-hidden" on:click={e => {
                    e.preventDefault();
                    console.log("Toggle folder", item.name);
                    toggleOpen(i());
                  }}>
                    {checkOpen(item) ? <FolderOpen class="size-[1rem]" /> : <FolderClosed class="size-[1rem]" />}
                    <span class="text-nowrap overflow-hidden truncate">{item.name}</span>
                  </div>
                </summary>
                <MenuList items={item.children} />
              </details>
            </li>
          ) : (
            <MenuItem item={item} />
          )
        }
      </For>
    </ul>
  );
}

const [isInit, setIsInit] = createSignal(false);


// Grid-Ansicht
function ContentBrowserGridView(props: ToolContextProps) {
  return (
    <div class="overflow-hidden overflow-y-auto max-w-full flex flex-wrap gap-4 p-4">
      <For each={browsableContextList}>
        {(context) => (
          <div class="card w-60 bg-base-100 shadow-sm hover:shadow-lg transition-shadow duration-300">
            <figure class="bg-base-300 py-2">
              {menuItems[context].icon()}
            </figure>
            <div class="card-body">
              <h2 class="card-title">{menuItems[context].name}</h2>
              <p>{menuItems[context].type}</p>
              <div class="card-actions">
                <button
                  type="button"
                  class="btn btn-xs btn-accent opacity-20 hover:opacity-100 transition-opacity duration-200 btn-block"
                  onClick={() => console.log("Neues Item hinzufügen")}
                >
                  Add new Item
                </button>
              </div>
            </div>
          </div>
        )}
      </For>
    </div>
  );
}

export function ContentBrowserListView(props: ToolContextProps) {
  // Beispiel: Namen dynamisch ändern
  // setMenuItems([...menuItems(), { name: "Neues Item" }]);

  return (
    <div class="overflow-hidden max-w-full">
      <div class="flex max-h-full flex-col justify-items-start overflow-y-auto">
        <For each={browsableContextList}>
          {(context) => (
            <div class="flex items-start pr-1">
              <Show when={menuItems[context].children?.length} fallback={<MenuList items={[menuItems[context]]} />}>
                <MenuList items={[menuItems[context]]} />
              </Show>
              <button
                type="button"
                class="btn btn-xs btn-ghost btn-square mt-3 text-gray-300"
                onClick={() => console.log("Neues Item hinzufügen")}
              >
                <PlusIcon />
              </button>
            </div>
          )}
        </For>
      </div>
    </div>
  );
}

function createMethodsList(newebTool: NewebTool): MenuItemType[] {
  const methodsListLocal: MenuItemType[] = [];
  for (const method of newebTool.rpcFactory.localMethodMap.values()) {
    methodsListLocal.push({
      name: method.name,
      icon: () => getTypeIcon("methods"),
      selectItem: (item) => selectItem(newebTool, item, newebTool.engineId, method),
      type: "method"
    });
  }
  const methodsListRemote: MenuItemType[] = [];
  for (const [engineId, methodMap] of Object.entries(newebTool.rpcFactory.remoteMethods)) {
    for (const method of Object.values(methodMap) as SerializedMethod[]) {
      methodsListRemote.push({
        name: method.name,
        icon: () => getTypeIcon("methods"),
        selectItem: (item) => selectItem(newebTool, item, engineId as UUIDDef, method),
        type: "method"
      });
    }
  }
  const methodsList: MenuItemType[] = [{
    name: "Local Methods",
    icon: () => getTypeIcon("methods"),
    type: "method",
    children: methodsListLocal
  }, {
    name: "Remote Methods",
    icon: () => getTypeIcon("methods"),
    type: "method",
    children: methodsListRemote
  }];
  return methodsList;
}

let id = 0;

function selectItem(newebTool: NewebTool, item: MenuItemType, engineId: UUIDDef, data: unknown) {
  const focusedItem: ToolContextSelectedItem = {
    id: id++,
    data,
    engineId,
    name: item.name,
    namespace: item.namespace,
    type: item.type,
  };
  newebTool.focusedItem = focusedItem;
}

function createComponentList(newebTool: NewebTool): MenuItemType[] {
  const componentListUi: MenuItemType[] = [];
  for (const component of newebTool.componentDictionaryByType.get("ui").keys()) {
    componentListUi.push({
      name: component,
      icon: () => getTypeIcon("components"),
      type: "component",
      selectItem: (item) => selectItem(newebTool, item, newebTool.engineId, component),
    });
  }
  const componentListAuto: MenuItemType[] = [];
  for (const component of newebTool.componentDictionaryByType.get("auto").keys()) {
    componentListAuto.push({
      name: component,
      icon: () => getTypeIcon("components"),
      type: "component",
      selectItem: (item) => selectItem(newebTool, item, newebTool.engineId, component),
    });
  }
  const componentChildren = [{
    name: "UI Components",
    icon: () => getTypeIcon("components"),
    type: "component",
    children: componentListUi
  }, {
    name: "Auto Components",
    icon: () => getTypeIcon("components"),
    type: "component",
    children: componentListAuto
  }];
  return componentChildren as MenuItemType[];
}

function createSceneList(newebTool: NewebTool): MenuItemType[] {
  const localSceneList: MenuItemType[] = [];
  for (const scene of newebTool.app.sceneMap.keys()) {
    localSceneList.push({
      name: scene,
      icon: () => getTypeIcon("scenes"),
      type: "scene",
      selectItem: (item) => selectItem(newebTool, item, newebTool.engineId, scene),
    });
  }
  const sceneChildren = [{
    name: "Local Scenes",
    type: "scene",
    icon: () => getTypeIcon("scenes"),
    children: localSceneList,
  }];
  return sceneChildren as MenuItemType[];
}

function init(newebTool: NewebTool) {
  if (!newebTool || isInit()) return;
  setIsInit(true);
  setMenuItems((prev) => {
    return {
      ...prev,
      components: {
        name: prev.components.name,
        icon: prev.components.icon,
        type: "component",
        children: createComponentList(newebTool)
      },
      methods: {
        name: prev.methods.name,
        icon: prev.methods.icon,
        type: "method",
        children: createMethodsList(newebTool)
      },
      scenes: {
        name: prev.scenes.name,
        icon: prev.scenes.icon,
        type: "scene",
        children: createSceneList(newebTool)
      }
    };
  });
}

export default function ContentBrowser(params: ToolContextProps) {
  const [newebTool] = newebSolidApp.newebTool;

  effect(() => {
    if (newebTool()) {
      init(newebTool());
    }
  })

  // Beispiel: landscape aus settings
  let landscape = params?.orientation;
  const visible = params?.visible;
  if (visible && (visible.area.type === "main" || visible.area.type === "mainDetail")) {
    landscape = "vertical";
  }
  
  return (
    landscape === "vertical"
      ? <ContentBrowserGridView params={params} />
      : <ContentBrowserListView params={params} />
  );
}