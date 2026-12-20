"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { copy } from "@/data/copy";
import { getPublicMediaUrl } from "@/lib/media";
import type { HighlightPhoto } from "@/types/content";
import s from "./Highlights.module.css";

const ui = copy.highlights.ui;
const alt = (h: HighlightPhoto) => h.alt || `${h.caption ? `${h.caption}. ` : ""}${h.kind === "chat" ? ui.altChat : ui.altPhoto}`;

type Props = { items: HighlightPhoto[]; start: number; onClose: () => void };

/**
 * Full-size viewer on a native <dialog>, so focus stays inside, Esc closes it and the page behind is inert.
 * Arrow keys, the buttons and a sideways swipe move between pictures. The picture is requested at quality 100.
 */
export function HighlightViewer({ items, start, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [i, setI] = useState(start);
  const x0 = useRef(0);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  const close = () => ref.current?.close();
  const go = (d: number) => setI((n) => (n + d + items.length) % items.length);
  const it = items[i];

  return (
    <dialog
      ref={ref}
      className={s.viewer}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && close()}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
    >
      <div className={s.vi}>
        <div className={s.vh}>
          <h3 id={titleId}>{it.caption || (it.kind === "chat" ? ui.chatTag : ui.viewer)}</h3>
          <button type="button" className={s.round} aria-label={ui.close} onClick={close}>✕</button>
        </div>
        <div
          key={it.id}
          className={s.vimg}
          style={{ "--ar": it.w / it.h } as CSSProperties}
          onTouchStart={(e) => { x0.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            const d = e.changedTouches[0].clientX - x0.current;
            if (Math.abs(d) > 50) go(d < 0 ? 1 : -1);
          }}
        >
          <Image src={getPublicMediaUrl(it.imagePath) || ""} alt={alt(it)} fill quality={100} sizes="(max-width: 900px) 94vw, 880px" priority style={{ objectFit: "contain" }} />
        </div>
        {items.length > 1 && (
          <div className={s.vc}>
            <button type="button" className={s.round} aria-label={ui.prev} onClick={() => go(-1)}>‹</button>
            <span>{i + 1} / {items.length}</span>
            <button type="button" className={s.round} aria-label={ui.next} onClick={() => go(1)}>›</button>
          </div>
        )}
      </div>
    </dialog>
  );
}
