import type {
  CreateIdType,
  LoggerOptions,
  LogLevel,
  NewebObject,
  Runtime,
} from "./../index.d.ts";

export class Logger implements NewebObject {
  get url(): string {
    return import.meta.url;
  }

  get objectName(): string {
    return Logger.objectName;
  }

  public static objectName: string = "Logger";

  static set options(options: LoggerOptions) {
    if (options.prefix) {
      Logger.prefix = options.prefix;
    }
    if (options.level) {
      Logger.setLevel(options.level);
    }
    Logger.withStack = !!options.withStack;
    Logger.allowLevelSwitch = !!options.allowLevelSwitch;
  }

  public static set runtime(runtime: Runtime | undefined) {
    Logger._runtime = runtime;
    Logger.prefix = `${Logger.runtime === "worker" ? "[worker]" : "[main]"}`;
  }

  public readonly object: CreateIdType;
  public readonly id: number = 0;

  private static _options: LoggerOptions = {
    prefix: "[neweb]",
    level: "silent",
    withStack: false,
    allowLevelSwitch: true,
  };
  private static _runtime: Runtime | undefined;
  private static withStack = false;
  private static level: number = 0;
  private static prefix: string = "";
  private static allowStack: boolean = true;
  private static allowLevelSwitch: boolean = true;
  private readonly newebObjectName: string;

  constructor(object: CreateIdType) {
    this.object = object;
    this.id = object.id;
    this.newebObjectName = object.objectName;
  }

  public static setLevel(level: LogLevel) {
    if (!Logger.allowLevelSwitch) return;
    switch(level) {
      case "debug":
        Logger.level = 4;
        break;
      case "log":
        Logger.level = 3;
        break;
      case "warn":
        Logger.level = 2;
        break;
      case "error":
        Logger.level = 1;
        break;
      case "silent":
        Logger.level = 0;
        break;
    }
  }

  private getCaller(): string {
    const err = new Error();
    const stack = err.stack?.split("\n");
    return `[${stack?.[3]?.trim()}]` || "unknown";
  }

  debug(...args: unknown[]) {
    if (Logger.level < 4) return;
    if (Logger.withStack && Logger.allowStack) {
      const caller = this.getCaller();
      console.log(`${Logger.prefix}[${this.newebObjectName}]`, ...args);
    } else {
      console.log(`${Logger.prefix}[${this.newebObjectName}]`, ...args);
    }
  }

  log(...args: unknown[]) {
    if (Logger.level < 3) return;
    if (Logger.withStack && Logger.allowStack) {
      const caller = this.getCaller();
      console.log(Logger.prefix, caller, ...args);
    } else {
      console.log(Logger.prefix, ...args);
    }
  }

  warn(...args: unknown[]) {
    if (Logger.level < 2) return;
    if (Logger.withStack && Logger.allowStack) {
      const caller = this.getCaller();
      console.warn(Logger.prefix, caller, ...args);
    } else {
      console.warn(Logger.prefix, ...args);
    }
  }

  error(...args: unknown[]) {
    if (Logger.level < 1) return;
    if (Logger.withStack && Logger.allowStack) {
      const caller = this.getCaller();
      console.error(Logger.prefix, caller, ...args);
    } else {
      console.error(Logger.prefix, ...args);
    }
  }
}
