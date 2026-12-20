import * as THREE from "three-r128";

/** What the classic GLTFLoader gives back for one file. Every piece of a scene is a child of `scene`. */
export type GLTFResult = { scene: THREE.Group };
export type GLTFLoaderLike = { load: (url: string, ok: (g: GLTFResult) => void, progress?: undefined, fail?: (e: unknown) => void) => void };

let ctor: Promise<new () => GLTFLoaderLike> | null = null;

/**
 * The GLTFLoader that matches three@0.128 (the "three-r128" alias).
 *
 * r128's module loader imports a different "three". Its classic build attaches itself to a global THREE and reads from it
 * every time it loads a file, so that global has to be set once and left alone. The Stage and the What we do row both need
 * the loader, so they share this one promise: whoever asks first sets the global up, and nobody replaces it afterwards.
 */
export function loadGLTFLoader(): Promise<new () => GLTFLoaderLike> {
  return (ctor ??= (async () => {
    const g = globalThis as unknown as { THREE?: Record<string, unknown> };
    g.THREE = { ...THREE };
    await import("three-r128/examples/js/loaders/GLTFLoader.js");
    return (g.THREE as unknown as { GLTFLoader: new () => GLTFLoaderLike }).GLTFLoader;
  })().catch((e: unknown) => {
    ctor = null; // let the next caller try again
    throw e;
  }));
}
