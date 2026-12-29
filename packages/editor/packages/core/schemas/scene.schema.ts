import type { SceneDef, VersionDef, ResourceData } from "@neweb/def";
import { z } from "zod";

// VersionDefSchema: prüft "1.2.3" oder "1.2.3-beta"
const VersionDefSchema = z.string().refine(val => {
  const parts = val.split("-");
  const main = parts[0].split(".");
  if (main.length !== 3) return false;
  if (!main.every(x => /^\d+$/.test(x))) return false;
  if (parts.length === 2 && !parts[1].length) return false;
  return true;
}, { message: "Invalid version format" }) as z.ZodType<VersionDef>;

// NamespaceDefSchema
const NamespaceDefSchema = z.object({
  name: z.string(),
  package: z.string().optional(),
  version: VersionDefSchema.optional(),
});

// ResourceDataSchema
const ResourceDataSchema = z.union([
  z.string(),
  z.boolean(),
  z.number(),
  z.null(),
  z.array(z.any()),
  z.record(z.string(), z.lazy(() => ResourceDataSchema)),
]) as z.ZodType<ResourceData>;

// ResourceDataDef-Schemas
const ResourceDataDefInlineSchema = z.object({
  type: z.literal("inline"),
  id: z.union([z.string(), z.number()]).optional(),
  name: z.string(),
  namespace: NamespaceDefSchema.optional(),
  scope: z.any().optional(),
  runtime: z.any().optional(),
  data: ResourceDataSchema,
});
const ResourceDataUrlSchema = z.object({
  type: z.string(),
  name: z.string(),
  namespace: NamespaceDefSchema.optional(),
});
const ResourceDataDataUrlSchema = ResourceDataUrlSchema.extend({
  type: z.literal("resourceData"),
  url: z.string(),
});
const ResourceDataSchemaUrlSchema = ResourceDataUrlSchema.extend({
  type: z.literal("schema"),
  url: z.string(),
});
const ResourceDataDefinitionUrlSchema = ResourceDataUrlSchema.extend({
  type: z.literal("resourceDefinition"),
  url: z.string(),
});
const ResourceDataDefSchema = z.union([
  ResourceDataDefInlineSchema,
  ResourceDataDataUrlSchema,
  ResourceDataSchemaUrlSchema,
  ResourceDataDefinitionUrlSchema,
]);

// ScopeDefSchema: exakt wie dein SceneScope-Typ!
const SceneScopeDefSchema = z.enum(["app", "thread", "scene"]);
const EntityScopeDefSchema = z.literal("entity");


// 1. UiComponentFrameworkFileEndings als Zod-Literal-Union
const UiComponentFrameworkFileEndingsSchema = z.union([
  z.literal(".ts"),
  z.literal(".ts.js"),
  z.literal(".js"),
  z.literal(".tsx"),
  z.literal(".jsx"),
  z.literal(".tsx.js"),
  z.literal(".jsx.js"),
  z.literal(".vue"),
  z.literal(".native"),
  z.literal(".astro"),
  z.literal(".svelte"),
  z.literal(".razor"),
  z.literal(".aspx"),
  z.literal(".hbs"),
]);

// 2. UiComponentFrameworks als Zod-Enum
const UiComponentFrameworksSchema = z.enum([
  "custom",
  "react",
  "react.native",
  "vue",
  "angular",
  "svelte",
  "preact",
  "lit",
  "jquery",
  "ember",
  "backbone",
  "solid",
  "inferno",
  "mithril",
  "stencil",
]);

// 3. UiComponentFrameworkEndings (als string, Template-Literal-Typen gehen in Zod nicht)
const UiComponentFrameworkEndingsSchema = z.string();

// 4. UiComponentFrameworksMaintained
const UiComponentFrameworksMaintainedSchema = z.object({
  framework: z.union([
    UiComponentFrameworksSchema,
    z.object({ name: z.string() }),
  ]), // <-- required!
  endings: UiComponentFrameworkFileEndingsSchema,
});

// 5. UiComponentFrameworksOptions
const UiComponentFrameworksOptionsSchema = z.union([
  UiComponentFrameworksSchema,
  UiComponentFrameworksMaintainedSchema,
]);

// 6. UiComponentConnectionTarget
const UiComponentConnectionTargetSchema = z.string().regex(
  /^(on:|event:|input:|action:).+/,
  "Invalid UiComponentConnectionTarget"
);

// 7. UiComponentConnection
const UiComponentConnectionSchema = z.object({
  uid: z.union([z.string(), z.number()]).optional(),
  name: z.string().optional(),
  namespace: z.any().optional(), // NamespaceDefSchema ggf. einfügen
  bind: z.object({
    scope: z.any(), // ScopeDefSchema ggf. einfügen
    name: z.string(),
    namespace: z.any().optional(), // NamespaceDefSchema ggf. einfügen
    target: UiComponentConnectionTargetSchema,
  }),
});

const SceneConfigUiComponentSchema = z.object({
  fileExtensions: z.array(UiComponentFrameworksOptionsSchema).optional(),
});

// ...du kannst das Schema jetzt z.B. so verwenden:
const UiComponentDefSchema = z.object({
  // ...andere Felder...
  framework: UiComponentFrameworksOptionsSchema.optional(),
  // ...
});


// ComponentBuilderSchema
const ComponentBuilderSchema = z.union([
  z.string(),
  z.object({
    name: z.string(),
    namespace: NamespaceDefSchema.optional(),
    child: z.string().optional(),
  }),
]);

// ComponentConfigSchema
const ComponentConfigSchema = z.object({
  scope: SceneScopeDefSchema.optional(),
  runtime: z.any().optional(),
  thread: z.any().optional(),
});

// ComponentDefSchema
const ComponentDefSchema = z.object({
  uid: z.union([z.string(), z.number()]).optional(),
  component: ComponentBuilderSchema,
  config: ComponentConfigSchema.optional(),
  commands: z.record(z.string(), z.array(z.any())).optional(),
});

// EntityDefSchema (rekursiv)
const EntityInputDefSchema = z.object({
  name: z.string(),
  data: ResourceDataSchema,
  namespace: NamespaceDefSchema.optional(),
  scope: EntityScopeDefSchema.optional(), // nur "entity"
});
const EntityEventDefSchema = z.object({
  name: z.string(),
  data: ResourceDataSchema,
  namespace: NamespaceDefSchema.optional(),
  scope: EntityScopeDefSchema.optional(), // nur "entity"
});
const EntitySignalDefSchema = z.object({
  name: z.string(),
  data: z.any().optional(),
  namespace: NamespaceDefSchema.optional(),
  scope: EntityScopeDefSchema.optional(), // nur "entity"
});

// EntityResourceDataDefInline, ... (wie gehabt, aber mit scope: "entity")
const EntityResourceDataDefInlineSchema = ResourceDataDefInlineSchema.extend({
  scope: EntityScopeDefSchema.optional(),
});
const EntityResourceDataDefinitionUrlSchema = ResourceDataDefinitionUrlSchema.extend({
  scope: EntityScopeDefSchema.optional(),
});
const EntityResourceDataSchemaUrlSchema = ResourceDataSchemaUrlSchema.extend({
  scope: EntityScopeDefSchema.optional(),
});
const EntityResourceDataDataUrlSchema = ResourceDataDataUrlSchema.extend({
  scope: EntityScopeDefSchema.optional(),
});
const EntityResourceDefSchema = z.union([
  EntityResourceDataDefInlineSchema,
  EntityResourceDataDefinitionUrlSchema,
  EntityResourceDataSchemaUrlSchema,
  EntityResourceDataDataUrlSchema,
]);

const EntityDefSchema: z.ZodType<any> = z.lazy(() =>
  z.object({
    uid: z.union([z.string(), z.number()]).optional(),
    entities: z.array(EntityDefSchema).optional(),
    components: z.array(ComponentDefSchema).optional(),
    resources: z.array(EntityResourceDefSchema).optional(),
    connections: z.array(z.any()).optional(), // ggf. EntityConnectionDefSchema ergänzen
    inputs: z.array(EntityInputDefSchema).optional(),
    events: z.array(EntityEventDefSchema).optional(),
    signals: z.array(EntitySignalDefSchema).optional(),
  })
);

// InputDef, EventDef, SignalDef
const InputDefSchema = z.object({
  name: z.string(),
  data: ResourceDataSchema,
  namespace: NamespaceDefSchema.optional(),
  scope: SceneScopeDefSchema.optional(),
});
const EventDefSchema = z.object({
  name: z.string(),
  data: ResourceDataSchema,
  namespace: NamespaceDefSchema.optional(),
  scope: SceneScopeDefSchema.optional(),
});
const SignalDefSchema = z.object({
  name: z.string(),
  data: z.any().optional(),
  namespace: NamespaceDefSchema.optional(),
  scope: SceneScopeDefSchema.optional(),
});

// SceneBaseDefSchema
const SceneBaseDefSchema = z.object({
  version: VersionDefSchema,
  name: z.string(),
  type: z.string(),
  namespace: NamespaceDefSchema.optional(),
});

// PathTypesSchema und PathDefSchema
const PathTypesSchema = z.enum([
  "maintained",
  "asset",
  "library",
  "module",
  "scene",
  "component",
  "uiComponent",
  "resourceData",
  "resourceDefinition",
  "tool",
  "schema",
]);
const PathDefSchema = z.object({
  name: z.string(),
  href: z.string(),
  type: PathTypesSchema.optional(),
  asset: z.any().optional(),
  namespace: NamespaceDefSchema.optional(),
});

// SceneDef-Schemas
const SceneDefParentSchema = SceneBaseDefSchema.extend({
  type: z.literal("parent"),
  config: z.any().optional(),
  entities: z.array(EntityDefSchema).optional(),
  paths: z.array(PathDefSchema).optional(),
  inputs: z.array(InputDefSchema).optional(),
  events: z.array(EventDefSchema).optional(),
  signals: z.array(SignalDefSchema).optional(),
  resources: z.array(ResourceDataDefSchema).optional(),
  base: z.record(PathTypesSchema, z.string()).optional(),
  commands: z.record(z.string(), z.any()).optional(),
});
const SceneDefChildSchema = SceneBaseDefSchema.extend({
  type: z.literal("child"),
  entities: z.array(EntityDefSchema).optional(),
  paths: z.array(PathDefSchema).optional(),
  inputs: z.array(InputDefSchema).optional(),
  events: z.array(EventDefSchema).optional(),
  signals: z.array(SignalDefSchema).optional(),
  resources: z.array(ResourceDataDefSchema).optional(),
  base: z.record(PathTypesSchema, z.string()).optional(),
  commands: z.record(z.string(), z.any()).optional(),
  config: z.any().optional(),
});
const SceneDefConnectionSchema = SceneBaseDefSchema.extend({
  type: z.literal("connections"),
  connections: z.array(z.any()).optional(),
});
const SceneDefUiComponentSchema = SceneBaseDefSchema.extend({
  type: z.literal("uiComponent"),
  config: SceneConfigUiComponentSchema,
});
const SceneDefRootSchema = SceneBaseDefSchema.extend({
  type: z.literal("root"),
  commands: z.record(z.string(), z.any()).optional(),
});

// Union für SceneDef
export const SceneDefSchema = z.union([
  SceneDefParentSchema,
  SceneDefChildSchema,
  SceneDefConnectionSchema,
  SceneDefUiComponentSchema,
  SceneDefRootSchema,
]);

// Typ aus Zod-Schema ableiten
export type SceneDefFromSchema = z.infer<typeof SceneDefSchema>;

// Utility-Typ für strikten Vergleich
type AssertEqual<T, U> =
  (<V>() => V extends T ? 1 : 2) extends
  (<V>() => V extends U ? 1 : 2) ? true : false;

// TypeScript-Check: Fehler, wenn Typen nicht kompatibel
export const _sceneDefTypeCheck: AssertEqual<SceneDef, SceneDefFromSchema> = true as const;

// Zuweisungstests für bessere Fehlermeldungen
export const _test1: SceneDef = {} as SceneDefFromSchema;
export const _test2: SceneDefFromSchema = {} as SceneDef;

// Unterschieds-Typen für gezielte Analyse
type Diff<T, U> = T extends U ? never : T;
export type SceneDefDiff = Diff<SceneDef, SceneDefFromSchema>;
export type SceneDefFromSchemaDiff = Diff<SceneDefFromSchema, SceneDef>;


