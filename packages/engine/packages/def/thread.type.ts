import type { NamespaceDef, LoggerOptions, ModeTypes } from "./index.d.ts";

export type ThreadNameType = "main" | "eventDispatcher" | string;

export type ThreadConfig = {
  name: ThreadNameType;
  options?: WorkerOptions;
  namespace?: NamespaceDef;
  allowTools?: boolean;
  logger?: LoggerOptions;
  maxEntitySize?: number;
  mode?: ModeTypes;
  typesafe?: boolean;
};
