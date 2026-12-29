import type { NewebObject } from "./index.ts";

export type CreateIdType = NewebObject & { id: number };
export type CreateId = (context: CreateIdType) => number;