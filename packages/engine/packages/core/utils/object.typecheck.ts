export function isFunction(obj: unknown): boolean {
  return typeof obj === "function";
}

export function isClass(obj: unknown): boolean {
  return (
    typeof obj === "function" &&
    /^class\s/.test(Function.prototype.toString.call(obj))
  );
}

export function isPromise(obj: any): obj is Promise<unknown> {
  return (
    !!obj && typeof obj.then === "function" && typeof obj.catch === "function"
  );
}

export function isAsyncFunction(fn: any): boolean {
  return typeof fn === "function" && fn.constructor.name === "AsyncFunction";
}

export function isPromiseLike(obj: any): obj is Promise<unknown> {
  return isAsyncFunction(obj) || isPromise(obj);
}