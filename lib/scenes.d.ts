import type * as T from "three";
export const sceneNames: string[];
export function buildScene(three: typeof T, kind: string, opts?: { floor?: boolean }): { root: T.Group; update: (t: number) => void };
