"use client";

import type { ReactNode } from "react";
import { useSceneOnView } from "@/hooks/useSceneOnView";
import type { SceneId } from "@/types/scene";

type Props = {
  scene: SceneId;
  /** Scene ids the Stage walks through while this section scrolls, e.g. "wire dev shp". Defaults to just `scene`. */
  path?: string;
  dim?: boolean;
  /** The section draws its own 3D (What we do). The Stage fades its fixed object out while the section is on screen, and the scene it names takes over only when the section ends. */
  veil?: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
};

/** A <section> that tells the Stage which scene to show while it is mid-screen. */
export function SceneSection({ scene, path, dim, veil, id, className, children }: Props) {
  const ref = useSceneOnView<HTMLElement>(scene, { dim });
  return (
    <section ref={ref} id={id} className={className} data-scene={scene} data-scene-path={path} data-scene-veil={veil ? "" : undefined}>
      {children}
    </section>
  );
}
