import type { NamespaceDef, LoggerOptions, ModeTypes } from "./index.d.ts";

export type ThreadNameType = "main" | "eventDispatcher" | string;

/** Shared worker configuration includes browser module worker credentials. */
export type NewebWorkerOptions = WorkerOptions & { credentials?: RequestCredentials };

export type ThreadConfig = {
  name: ThreadNameType;
  options?: NewebWorkerOptions;
  namespace?: NamespaceDef;
  allowTools?: boolean;
  logger?: LoggerOptions;
  maxEntitySize?: number;
  mode?: ModeTypes;
  typesafe?: boolean;
};
