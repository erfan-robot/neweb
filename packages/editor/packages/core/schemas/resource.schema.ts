import type {
  NewebMetaInputMetaType,
  NewebToolsInputBooleanMeta,
  NewebToolsStringMeta,
  NewebToolsNumberMeta,
  NewebToolsBigIntMeta,
  NewebToolsArrayMeta,
  NewebToolsObjectMeta,
} from "@neweb/api";
import { z } from "zod";

// Boolean
function zodSchemaFromBooleanMeta(meta: NewebToolsInputBooleanMeta): z.ZodBoolean {
  let schema = z.boolean();
  if (meta.required === false) schema = schema.optional() as unknown as z.ZodBoolean;
  if (meta.default !== undefined) schema = schema.default(meta.default) as unknown as z.ZodBoolean;
  return schema.describe(meta.description || meta.label || meta.name);
}

// String
function zodSchemaFromStringMeta(meta: NewebToolsStringMeta): z.ZodString {
  let schema = z.string();
  if (meta.required === false) schema = schema.optional() as unknown as z.ZodString;
  if (meta.default !== undefined) schema = schema.default(meta.default) as unknown as z.ZodString;
  if (meta.regex) schema = schema.regex(new RegExp(meta.regex));
  if (meta.enum) schema = z.enum([...meta.enum]) as unknown as z.ZodString;
  return schema.describe(meta.description || meta.label || meta.name);
}

// Number
function zodSchemaFromNumberMeta(meta: NewebToolsNumberMeta): z.ZodNumber {
  let schema = z.number();
  if (meta.required === false) schema = schema.optional() as unknown as z.ZodNumber;
  if (meta.default !== undefined) schema = schema.default(meta.default) as unknown as z.ZodNumber;
  if (meta.min !== undefined) schema = schema.min(meta.min);
  if (meta.max !== undefined) schema = schema.max(meta.max);
  if (meta.enum) schema = z.union(meta.enum.map(v => z.literal(v))) as unknown as z.ZodNumber;
  return schema.describe(meta.description || meta.label || meta.name);
}

// BigInt
function zodSchemaFromBigIntMeta(meta: NewebToolsBigIntMeta): z.ZodBigInt {
  let schema = z.bigint();
  if (meta.required === false) schema = schema.optional() as unknown as z.ZodBigInt;
  if (meta.default !== undefined) schema = schema.default(BigInt(meta.default)) as unknown as z.ZodBigInt;
  if (meta.min !== undefined) schema = schema.refine(val => val >= BigInt(meta.min), { message: `>= ${meta.min}` });
  if (meta.max !== undefined) schema = schema.refine(val => val <= BigInt(meta.max), { message: `<= ${meta.max}` });
  if (meta.enum) {
    const enumArr = Array.isArray(meta.enum) ? meta.enum : [meta.enum];
    schema = z.union(enumArr.map(v => z.literal(BigInt(v)))) as unknown as z.ZodBigInt;
  }
  return schema.describe(meta.description || meta.label || meta.name);
}

// Array
function zodSchemaFromArrayMeta(meta: NewebToolsArrayMeta): z.ZodArray<z.ZodAny> {
  let itemSchema: z.ZodType<unknown> = z.any();
  if (meta.itemType && typeof meta.itemType === "object" && "type" in meta.itemType) {
    itemSchema = zodSchemaFromMeta(meta.itemType as NewebMetaInputMetaType);
  } else if (typeof meta.itemType === "string") {
    switch (meta.itemType) {
      case "string": itemSchema = z.string(); break;
      case "number": itemSchema = z.number(); break;
      case "boolean": itemSchema = z.boolean(); break;
      case "bigint": itemSchema = z.bigint(); break;
      default: itemSchema = z.any();
    }
  }

  // Erstelle das Array-Schema
  let schema = z.array(itemSchema);

  // Hier kannst du Array-Methoden wie min/max aufrufen, falls du sie brauchst:
  if (meta.min !== undefined) schema = schema.min(meta.min);
  if (meta.max !== undefined) schema = schema.max(meta.max);

  // Jetzt erst optional/default
  if (meta.required === false) schema = schema.optional() as unknown as z.ZodArray<z.ZodAny>;
  if (meta.default !== undefined) schema = schema.default(meta.default) as unknown as z.ZodArray<z.ZodAny>;

  return schema.describe(meta.description || meta.label || meta.name) as unknown as z.ZodArray<z.ZodAny>;
}

// Object
function zodSchemaFromObjectMeta(meta: NewebToolsObjectMeta): z.ZodRecord<z.ZodString, z.ZodAny> {
  const shape: Record<string, z.ZodType<unknown>> = {};
  for (const key in meta.properties) {
    shape[key] = zodSchemaFromMeta(meta.properties[key]);
  }
  let schema = z.object(shape);
  if (meta.required === false) schema = schema.optional() as unknown as z.ZodObject<{
    [x: string]: z.ZodType<unknown, unknown, z.core.$ZodTypeInternals<unknown, unknown>>;
  }, z.core.$strip>;
  if (meta.default !== undefined) schema = schema.default(meta.default as any) as unknown as z.ZodObject<{
    [x: string]: z.ZodType<unknown, unknown, z.core.$ZodTypeInternals<unknown, unknown>>;
  }, z.core.$strip>;
  if (meta.enum) schema = z.union(meta.enum.map(v => z.literal(v as any))) as unknown as z.ZodObject<{
    [x: string]: z.ZodType<unknown, unknown, z.core.$ZodTypeInternals<unknown, unknown>>;
  }, z.core.$strip>;
  return schema.describe(meta.description || meta.label || meta.name) as unknown as z.ZodRecord<z.ZodString, z.ZodAny>;
}

// Zentrale Factory
export function zodSchemaFromMeta(meta: NewebMetaInputMetaType): z.ZodType<unknown> {
  switch (meta.type) {
    case "boolean": return zodSchemaFromBooleanMeta(meta);
    case "string": return zodSchemaFromStringMeta(meta);
    case "number": return zodSchemaFromNumberMeta(meta);
    case "bigint": return zodSchemaFromBigIntMeta(meta);
    case "array": return zodSchemaFromArrayMeta(meta);
    case "object": return zodSchemaFromObjectMeta(meta);
    default:
      throw new Error(`Unsupported meta type: ${(meta as any).type}`);
  }
}