import type { UUIDDef } from "../../def/index.d.ts";

const createRandomNumber = () => Math.round(Math.random() * 1000000);
const createRandomString = () => Math.random().toString(36).substring(2, 15);
const createRandomUUID = () => crypto.randomUUID();

export function newebGenerateRandomId(type: "string"): string;
export function newebGenerateRandomId(type: "number"): number;
export function newebGenerateRandomId(type: "uuid"): UUIDDef;
export function newebGenerateRandomId(type: "string" | "number" | "uuid"): string | number | UUIDDef {
  switch (type) {
    case "string":
      return createRandomString();
    case "number":
      return createRandomNumber();
    case "uuid":
      return createRandomUUID();
  }
}