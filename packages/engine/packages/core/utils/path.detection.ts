import type { PathTypes } from "./../index.d.ts";

const componentPathEndings = new Set<string>([
  "component.ts",
  "component.js",
  "component.ts.js",
]);

function isComponentPath(path: string): boolean {
  for (const endings of componentPathEndings) {
    if (path.endsWith(endings)) {
      return true;
    }
  }
  return false;
}

const uiComponentPathEndings = new Set<string>([
  ".tsx",
  ".jsx",
  ".tsx.js",
  ".jsx.js"
]);

function isUiComponentPath(path: string): boolean {
  for (const endings of uiComponentPathEndings) {
    if (path.endsWith(endings)) {
      return true;
    }
  }
  return false;
}

const uiComponentFrameworkEndings = new Map<string, string>();

function isUiComponentFrameworkPath(path: string): boolean {
  for (const [endings] of uiComponentFrameworkEndings) {
    if (path.endsWith(endings)) {
      return true;
    }
  }
  return false;
}

const modulePathEndings = new Set<string>([
  ".ts",
  ".js",
  ".ts.js"
]);

function isModulePath(path: string): boolean {
  for (const endings of modulePathEndings) {
    if (path.endsWith(endings)) {
      return true;
    }
  }
  return false;
}

const libraryPathEndings = new Set<string>([
  "library.ts",
  "library.ts.js",
  "library.js"
]);

function isLibraryPath(path: string): boolean {
  for (const endings of libraryPathEndings) {
    if (path.endsWith(endings)) {
      return true;
    }
  }
  return false;
}

const toolPathEndings = new Set<string>([
  "tool.ts",
  "tool.ts.js"
]);

function isToolPath(path: string): boolean {
  for (const endings of toolPathEndings) {
    if (path.endsWith(endings)) {
      return true;
    }
  }
  return false;
}

const resourcePathEndings = new Set<string>([
  "resource.ts",
  "resource.ts.js",
  "resource.js"
]);

function isResourcePath(path: string): boolean {
  for (const endings of resourcePathEndings) {
    if (path.endsWith(endings)) {
      return true;
    }
  }
  return false;
}

export function newebPathTypeDetection(path: string): PathTypes {
  if (path.endsWith("scene.json")) {
    return "scene";
  }
  if (isLibraryPath(path)) {
    return "library";
  }
  if (isComponentPath(path)) {
    return "component";
  }
  if (path.endsWith("res.json")) {
    return "resourceData";
  }
  if (isUiComponentPath(path)) {
    return "uiComponent";
  }
  if (isToolPath(path)) {
    return "tool";
  }
  if (isResourcePath(path)) {
    return "resourceDefinition";
  }
  if (isUiComponentFrameworkPath(path)) {
    return "uiComponent";
  }
  if (isModulePath(path)) {
    return "module";
  }
  return "maintained";
}

export function getFilenameFromUrl(pathname: string): string {
  return pathname.substring(pathname.lastIndexOf("/") + 1);
}