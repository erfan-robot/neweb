import type { SceneDefParent, SceneDefChild, PathTypes } from "./../index.d.ts";
import { newebPathTypeDetection } from "./path.detection.ts";

/** Resolve a configured path relative to the owning scene (or its explicit base). */
export function resolveScenePath(sceneUrl: URL, href: string, base?: string): URL {
  return new URL(href, base ? new URL(base, sceneUrl) : sceneUrl);
}

/** Creates typed path groups; absent paths and bases are valid scene configuration. */
export function createPathMap(url: URL, scene: SceneDefParent | SceneDefChild): Map<PathTypes, Map<string, URL>> {
  const pathMap = new Map<PathTypes, Map<string, URL>>();
  for (const pathDef of scene.paths ?? []) {
    const pathType = pathDef.type ?? newebPathTypeDetection(pathDef.href);
    const pathDefUrl = resolveScenePath(url, pathDef.href, scene.base?.[pathType]);
    const map = pathMap.get(pathType) ?? new Map<string, URL>();
    map.set(pathDef.name, pathDefUrl);
    pathMap.set(pathType, map);
  }
  return pathMap;
}
