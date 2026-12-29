import type { SceneDefParent, SceneDefChild, PathTypes } from "./../index.d.ts";
import { newebPathTypeDetection, getFilenameFromUrl } from "./index.ts";

const knownPathTypes: PathTypes[] = ["component", "resourceDefinition", "asset", "tool", "asset", "library", "module", "resourceData", "uiComponent"];

/**
 * Can throw Error
 * Creates a mapping of path types to their corresponding URLs for a given scene.
 * @param url The base URL to resolve relative paths against.
 * @param scene The scene definition containing path information.
 * @returns A map of path types to their resolved URLs.
 */
export function createPathMap(url: URL, scene: SceneDefParent | SceneDefChild): Map<PathTypes, Map<string, URL>> {
  const pathMap = new Map<PathTypes, Map<string, URL>>();
  let bases = new Map(Object.entries(scene.base));
  for (const pathDef of scene.paths) {
    const pathType = pathDef.type ? pathDef.type : newebPathTypeDetection(pathDef.href);
    let base = bases.get(pathDef.type);
    if (base) {
      
    }

    const filename = getFilenameFromUrl(pathDef.href);
    let fileDir = `${pathDef.href.replace(filename, "")}`;
    let pathDefUrl: URL;
    if (base) {
      const baseFilename = getFilenameFromUrl(url.href);
      if (fileDir) {
        const baseDir = `${url.href.replace(baseFilename, "")}`;
        fileDir = baseDir + fileDir;
      } else {
        fileDir = `${url.href.replace(baseFilename, "") + base}`;
      }
    }
    if (fileDir) {
      pathDefUrl = new URL(filename, fileDir);
    } else {
      pathDefUrl = new URL(pathDef.href, this.contextManager.root._url);
    }
    let map = pathMap.get(pathType) || new Map<string, URL>();
    map.set(pathDef.name, pathDefUrl);
    pathMap.set(pathType, map);
  }
  return pathMap;
}