import type {
  NewebLibrary,
  ResourceData,
  VersionDef,
  NamespaceDef,
  Runtime,
  PathTypes,
  NewebTool,
  NewebUiComponentProps,
  NewebUiComponentFunction,
  InputDef,
  EventDef,
  SignalDef,
  UUIDDef,
  MethodSelector,
  InjectTypes,
  NewebComponentMetaInfo,
  MethodScope,
  UiComponentRef,
  UiComponentFrameworks,
  NewebUiComponentManager
} from "./api.d.ts";

export type NewebToolContext = NewebTool;
export type AreaName = `${AreaTypes}-${number}`;
export type AreaMap = Map<AreaName, Area>;
export type AreaList = Area[];
export type AreaTypes = "general" | "main" | "mainDetail" | "select";

export type Area<T = unknown> = {
  id: number;
  name: string;
  key: AreaName;
  activeTool: ToolTabItem["tool"] | null;
  activeToolProps: ToolContextProps | null;
  activeTab: ToolTabItem<T> | null;
  type: AreaTypes;
  tabs: ToolTabItem<T>[];
};

export interface ToolSetting extends NewebUiComponentProps {
  visible?: false | {
    area: Area;
  };
}

export type ToolContextProps = ToolSetting;

export type ToolContextSelectedItemType = "method" | Exclude<PathTypes, "module">;

export interface ToolContextSelectedItem<T = unknown> {
  id: number;
  name: string;
  type: ToolContextSelectedItemType;
  data: T;
  engineId: UUIDDef;
  url?: string;
  namespace?: NamespaceDef;
  description?: string;
  icon?: string;
}

export type TabKey = `${string}-${number}`;
export interface ToolTabItem<T = unknown> {
  id: number;
  name: string;
  tool: {
    id: number;
    ref: UiComponentRef | null;
    manager: NewebUiComponentManager<ToolContextProps, T>;
  }
  label: T;
  key: TabKey;
  areas?: AreaTypes[];
  area?: Area;
  url?: string;
  namespace?: NamespaceDef;
  description?: string;
  icon?: string;
}

export interface NewbeToolInterface<T = unknown> {
  id: number;
  name: string;
  namespace?: NamespaceDef;
  description?: string;
  icon?: string;
  areas?: AreaTypes[];
  framework: Exclude<UiComponentFrameworks, "custom"> | {
    name: string;
  };
  manager: NewebUiComponentManager<ToolContextProps, T>;
}

export type ToolContextUpdateEventType =
  | "init"
  | "areaUpdate"
  | "tabUpdate"
  | "sceneUpdate"
  | "componentUpdate"
  | "resourceUpdate"
  | "resourceDefinitionUpdate"
  | "resourceDataUpdate"
  | "methodUpdate"
  | "tabItemUpdate"
  | "focusUpdate"
  | "toolUpdate";

export interface ToolContextUpdateEvent<T = unknown> {
  event: ToolContextUpdateEventType;
  context: NewebToolContext;
  params?: T;
}

export type NewebToolsSupportetTypes = "null" | "boolean" | "string" | "number" | "bigint" | "array" | "object" | "ref";
export type NewebToolsVersion = "1.0.0" | VersionDef;

export interface NewebToolsObject {
  name: string;
  type: NewebToolsSupportetTypes;
}
export interface NewebToolsWidget {
  name: string;
  url: string | URL;
  description?: string;
  label?: string;
  icon?: string;
}

export interface NewebToolsSignalMeta extends NewebToolsObject {
  type: "null";
  description?: string;
  label?: string;
  icon?: string;
  widgets?: NewebToolsWidget[];
}

export interface NewebToolsInputBooleanMeta extends NewebToolsObject {
  type: "boolean";
  required?: boolean;
  default?: boolean;
  description?: string;
  label?: string;
  icon?: string;
  variant?: "switch" | "checkbox";
  widgets?: NewebToolsWidget[];
}

export interface NewebToolsStringDateVariant {
  type: "date" | "dateTime" | "datetime-local";
  format: string;
  range?: {
    start: string;
    end: string;
  };
  widgets?: NewebToolsWidget[];
}

export interface NewebToolsStringTimeVariant {
  type: "time" | "dateTime" | "datetime-local";
  format: string;
  range?: {
    start: string;
    end: string;
  };
  widgets?: NewebToolsWidget[];
}

export type NewebStringEncoding =
  | "ascii"
  | "utf8"
  | "utf-8"
  | "utf16le"
  | "utf-16le"
  | "ucs2"
  | "ucs-2"
  | "base64"
  | "base64url"
  | "latin1"
  | "binary"
  | "hex";

// Web
export type NewebToolsScriptLanguageWeb =
  | "typescript"
  | "javascript"
  | "typescript-tsx"
  | "javascript-jsx"
  | "typescript-react"
  | "javascript-react"
  | "typescript-react-native"
  | "javascript-react-native"
  | "html"
  | "css"
  | "less"
  | "scss"
  | "astro"
  | "svelte"
  | "angular";

// Native
export type NewebToolsScriptLanguageNative =
  | "c"
  | "c++"
  | "c#"
  | "go"
  | "rust"
  | "swift"
  | "kotlin"
  | "objective-c"
  | "dart"
  | "scala"
  | "haskell"
  | "elixir"
  | "f#"
  | "fortran"
  | "erlang"
  | "ada"
  | "pascal"
  | "assembly"
  | "nim"
  | "crystal"
  | "vala";

// Scripting
export type NewebToolsScriptLanguageScripting =
  | "python"
  | "ruby"
  | "bash"
  | "shell"
  | "lua"
  | "perl"
  | "php"
  | "groovy"
  | "matlab"
  | "prolog"
  | "lisp"
  | "scheme"
  | "awk"
  | "powershell"
  | "makefile"
  | "dockerfile";

// Data/Markup
export type NewebToolsScriptLanguageData =
  | "json"
  | "yaml"
  | "xml"
  | "ini"
  | "toml"
  | "markdown"
  | "latex"
  | "sql"
  | "plsql";

export type NewebToolsScriptLanguageType =
  | NewebToolsScriptLanguageWeb
  | NewebToolsScriptLanguageNative
  | NewebToolsScriptLanguageScripting
  | NewebToolsScriptLanguageData;

export type NewebJsPrimitivesDateMeta = {
  type: "date";
  format: string;
  replaceWithNow?: boolean;
};

export type NewebJsPrimitivesClassMeta = {
  type: "class";
  name: string;
  constructorParams: ResourceData[];
};

export type NewebJsPrimitivesRequestMeta = {
  type: "request";
  url: string;
  requestType: "GET" | "POST" | "PUT" | "DELETE";
  id: string;
  idSchema?: {
    namespace: NamespaceDef;
    regex?: string;
  };
  body?: ResourceData;
};

export type NewebJsPrimitivesResponseMeta = {
  type: "response";
  id: string;
  idSchema?: {
    namespace: NamespaceDef;
    regex?: string;
  };
  requestType: "GET" | "POST" | "PUT" | "DELETE";
  body?: ResourceData;
};

export type NewebJsPrimitivesWebAssemblyTypeMeta = "wasm32" | "wasm64" | "wat" | "string";

export type NewebJsPrimitivesWebAssemblyMeta = {
  type: "webAssembly";
  webAssemblyType: NewebJsPrimitivesWebAssemblyTypeMeta;
  body?: ResourceData;
  version?: VersionDef;
};

export type NewebJsPrimitives = "string" | "number" | "boolean" | "null" | "undefined" | "bigint" | "symbol" | "function" | "array" | "object" | "regexp" | "map" | "set" | "weakmap" | "weakset" | "error" | "blob";

export type NewebTsPrimitives = "never" | "unknown" | "any" | "void";

export type NewebScriptPrimitives = NewebJsPrimitives | NewebTsPrimitives | NewebJsPrimitivesDateMeta | NewebJsPrimitivesClassMeta | NewebJsPrimitivesWebAssemblyMeta;

export type NewebScriptPrimitivesType = NewebScriptPrimitives & Exclude<string, NewebScriptPrimitives>;

export type NewebToolsLib = NewebLibrary;

export type NewebToolsTransform = {
  input?: {
    [key: string]: {
      from: NewebScriptPrimitives;
      to: NewebScriptPrimitives;
    };
  };
  output?: {
    [key: string]: {
      from: NewebScriptPrimitives;
      to: NewebScriptPrimitives;
    };
  };
};

export type NewebToolsFunctionType = {
  type: "function";
  transform?: NewebToolsTransform;
}

export type NewebToolsAsyncType = {
  type: "async";
  transform?: NewebToolsTransform;
}

export type NewebToolsModuleType = {
  type: "module",
}

export type NewebToolsScriptType = NewebToolsFunctionType | NewebToolsAsyncType | NewebToolsModuleType;

export interface NewebToolsStringScriptMeta {
  type: "script";
  language: NewebToolsScriptLanguageType;
  runtime?: Runtime;
  scriptType?: NewebToolsScriptType;
  libs?: NewebToolsLib[];
}

export type NewebToolsStringPrimitives = "text" | "textarea" | "richtext" | "email" | "url" | "password" | "search" | "uuid" | "ip" | "color" | "number" | "tel" | "file";
export type NewebToolsStringComplex = NewebToolsStringDateVariant | NewebToolsStringScriptMeta;
export type NewebToolsStringMetaVariants = NewebToolsStringPrimitives | NewebToolsStringComplex;

export interface NewebToolsStringMeta extends NewebToolsObject {
  type: "string";
  default?: string;
  required?: boolean;
  enum?: string[];
  description?: string;
  label?: string;
  icon?: string;
  encoding?: NewebStringEncoding;
  variant?: NewebToolsStringMetaVariants;
  regex?: string;
  widgets?: NewebToolsWidget[];
}

export interface NewebToolsNumberMeta extends NewebToolsObject {
  type: "number";
  required?: boolean;
  default?: number;
  enum?: number[];
  description?: string;
  label?: string;
  icon?: string;
  variant?: "text" | "color" | "number";
  min?: number;
  max?: number;
  step?: number;
  widgets?: NewebToolsWidget[];
}

export interface NewebToolsBigIntMeta extends NewebToolsObject {
  type: "bigint";
  required?: boolean;
  default: bigint | string | number;
  enum?: bigint | string | number[];
  serializedAs?: string | number;
  description?: string;
  label?: string;
  icon?: string;
  variant?: "text" | "color" | "dateTime" | "date";
  min?: number;
  max?: number;
  step?: number;
  widgets?: NewebToolsWidget[];
}

export interface NewebToolsArrayMeta extends NewebToolsObject {
  type: "array";
  required?: boolean;
  default?: ResourceData[];
  enum?: ResourceData[];
  description?: string;
  label?: string;
  icon?: string;
  min?: number;
  max?: number;
  itemType?: "string" | "number" | "boolean" | "bigint" | {
    type: "object";
    properties: {
      [key: string]: NewebMetaInputMetaType;
    };
  } | {
    type: "array";
    items: NewebMetaInputMetaType;
  };
  widgets?: NewebToolsWidget[];
}

export interface NewebToolsObjectMeta extends NewebToolsObject {
  type: "object";
  required?: boolean;
  default?: object;
  enum?: object[];
  description?: string;
  label?: string;
  icon?: string;
  properties: {
    [key: string]: NewebMetaInputMetaType;
  };
  widgets?: NewebToolsWidget[];
}

export interface NewebToolsRef extends NewebToolsObject {
  type: "ref";
  name: string;
}

export type NewebMetaInputMetaType = NewebToolsRef | NewebToolsInputBooleanMeta | NewebToolsStringMeta | NewebToolsNumberMeta | NewebToolsBigIntMeta | NewebToolsArrayMeta | NewebToolsObjectMeta;

export interface NewebToolsInputPrimitivMeta extends NewebToolsObject {
  type: "boolean" | "string" | "number" | "null" | "bigint";
  required?: boolean;
  default?: ResourceData;
}

export type NewebToolsEventMeta = NewebToolsSignalMeta | NewebToolsInputPrimitivMeta | NewebToolsArrayMeta | NewebToolsObjectMeta;

export type NewebToolsEditor = {
  inputs?: NewebMetaInputMetaType[];
  events?: NewebToolsEventMeta[];
}

export type MethodMock = ((params: unknown) => Promise<unknown>) | ((params: unknown) => unknown)

export type NewebToolsTestType = "unit" | "integration" | "e2e" | "performance" | "smoke" | "custom" | "skip";
export type NewebToolsTestSetupComponent = {
  skip?: boolean;
  test: string | URL | NewebToolsTestComponent;
}

export type NewebToolsTestMethodSetup = {
  skip?: boolean;
  test: string | URL | NewebToolsTestMethodUnit;
}

export type NewebToolsTestAssertTypes =
  | "null"
  | "undefined"
  | "notNull"
  | "NotUndefined"
  | "deepStrictEqual"
  | "notDeepStrictEqual"
  | "deepEqual"
  | "notDeepEqual"
  | "strictEqual"
  | "notStrictEqual";

export type AssertFunction = ((value: ResourceData, result: ResourceData) => boolean);
export type NewebToolsTestAssert = NewebToolsTestAssertTypes;

export interface NewebToolsTestMethodUnit {
  scope?: MethodScope;
  runtime?: Runtime;
  hooks?: {
    beforeAll?: MethodMock;
    afterAll?: MethodMock;
    beforeEach?: MethodMock;
    afterEach?: MethodMock;
    between?: MethodMock;
  }
  assert?: AssertFunction;
  params?: {
    skip?: boolean,
    value: ResourceData,
    result?: ResourceData | {
      skipAssertFunction?: boolean,
      assert: NewebToolsTestAssert,
    },
  }[];
}

export type NewebToolsTestMethod = "skip" | {
  [key in NewebToolsTestType]: NewebToolsTestMethodSetup[];
};

export interface NewebTools {
  version: "1.0.0";
  isToolComponent?: boolean;
  editor?: NewebToolsEditor;
  test?: "skip" | {
    [key in NewebToolsTestType]: NewebToolsTestSetupComponent[];
  };
  libraries?: string[];
  maintained?: {
    [key: string]: unknown;
  };
}

export interface NewebToolTestSetup {
  testId?: number | string | UUIDDef;
  inputs?: InputDef[];
  events?: EventDef[];
  signals?: SignalDef[];
  methods?: { [key: MethodSelector]: MethodMock };
  result: {
    inputs?: InputDef[];
    events?: EventDef[];
    called?: {
      signals?: SignalDef[];
      methods?: { [key: MethodSelector]: MethodMock };
    }
  }
}

export interface NewebToolsTestComponent {
  multithreaded?: boolean;
  minDelay?: number;
  setup: NewebToolTestSetup[];
  inject?: {
    [key in InjectTypes]: unknown;
  };
  uses?: {
    [key in keyof NewebComponentMetaInfo["uses"]]: unknown;
  };
}


export interface NewebResourceTools {
  version: "1.0.0";
  isToolResource?: boolean;
  editor: NewebMetaInputMetaType;
  libs?: string[];
  tools?: string[];
  maintained?: {
    [key: string]: unknown;
  };
}

export interface NewebMethodTools {
  version: "1.0.0";
  params?: NewebMetaInputMetaType;
  return?: NewebToolsSignalMeta | NewebMetaInputMetaType;
  test?: "skip" | NewebToolsTestMethod;
  [key: string]: unknown;
}