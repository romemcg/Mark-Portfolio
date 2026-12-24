import type * as T from "three";
export const sceneNames: string[];
export function buildScene(three: typeof T, kind: string, opts?: { floor?: boolean }): { root: T.Group; update: (t: number, step?: number) => void };
export function stageFor(three: typeof T, scene: T.Scene, renderer: T.WebGLRenderer): (aspect: number, turn?: number, lift?: number) => T.PerspectiveCamera;
