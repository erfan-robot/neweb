import type { editor } from "monaco-editor";
export type { editor } from "monaco-editor";
import * as monaco from 'monaco-editor/esm/vs/editor/editor.main.js';
export * as monaco from 'monaco-editor/esm/vs/editor/editor.main.js';

export const monacoApi: typeof editor = monaco.editor as typeof editor;
