"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { OpenButton } from "@/components/shared/OpenButton";
import { SceneSection } from "@/components/shared/SceneSection";
import { copy } from "@/data/copy";
import { useMotionMode } from "@/hooks/useMotionMode";
import { getPublicMediaUrl } from "@/lib/media";
import { useSiteContent } from "@/providers/SiteContentProvider";
import type { HighlightPhoto } from "@/types/content";
import { HScroller } from "./HScroller";
import { HighlightViewer } from "./HighlightViewer";
import s from "./Highlights.module.css";

const ui = copy.highlights.ui;
/** Each print hangs at its own small angle. The list repeats, so the order never looks planned. */
const TILT = [-2.2, 1.6, -1, 2.4, -1.8, 0.8, -2.6, 1.2];
/** Printed height in px on a phone and on a larger screen. Chat screenshots hang taller so the text stays legible. */
const HEIGHT = { photo: [250, 320], chat: [300, 384] } as const;

export const altOf = (h: HighlightPhoto) => h.alt || `${h.caption ? `${h.caption}. ` : ""}${h.kind === "chat" ? ui.altChat : ui.altPhoto}`;

/**
 * Highlights (main only): photos of people in the Albert Nelly hoodie and screenshots of chats from finished deals, hung on a thread.
 * It sits between Join and the footer and renders nothing until the control room has one published highlight.
 * The pictures are served through the Next image optimiser at quality 90 and load lazily; the full-size viewer asks for quality 100.
 * No 3D of its own: the Stage keeps the bubble scene from Join behind it, dimmed (as in Selected work) so the pictures stay the focus.
 */
export default function Highlights() {
  const items = useSiteContent().highlights ?? [];
  const mode = useMotionMode();
  const [open, setOpen] = useState<number | null>(null);
  const [seen, setSeen] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);

  // Full: the prints swing into place once, the first time the thread comes into view. Light and Still show them at rest.
  useEffect(() => {
    const el = rowRef.current;
    if (!el || mode !== "full" || seen) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [mode, seen, items.length]);

  if (items.length === 0) return null;
  const hung = seen || mode !== "full";

  return (
    <SceneSection scene="bub" dim id="highlights" className="section">
      <div className="wrap">
        <h2>{copy.highlights.title}</h2>
        <p className={s.lead}>{copy.highlights.lead}</p>
        <div ref={rowRef} className={`${s.thread} ${mode === "full" ? s.full : ""} ${mode === "still" ? s.still : ""} ${hung ? "" : s.pre}`}>
          <HScroller label={ui.rowLabel} mode={mode} size="free" align="start" gap={30}>
            {items.map((h, i) => {
              const [hp, hd] = HEIGHT[h.kind];
              const ar = h.w / h.h;
              const caption = h.caption || (h.kind === "chat" ? ui.chatTag : "");
              return (
                <div key={h.id} className={`${s.hang} ${h.kind === "chat" ? s.chat : ""}`} style={{ "--rot": `${TILT[i % TILT.length]}deg`, "--i": Math.min(i, 6), "--ar": ar } as CSSProperties}>
                  <svg className={s.line} viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M0 6 L5 6 Q50 40 95 6 L100 6" fill="none" stroke="currentColor" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
                  </svg>
                  <button type="button" className={s.print} aria-label={`${ui.open}: ${h.caption || altOf(h)}`} onClick={() => setOpen(i)}>
                    <span className={s.peg} style={{ left: "17%" }} aria-hidden="true" />
                    <span className={s.peg} style={{ left: "75%" }} aria-hidden="true" />
                    <span className={s.frame}>
                      <Image
                        className={s.img}
                        src={getPublicMediaUrl(h.imagePath) || ""}
                        alt={altOf(h)}
                        width={h.w}
                        height={h.h}
                        quality={90}
                        sizes={`(max-width: 699px) ${Math.round(ar * hp)}px, ${Math.round(ar * hd)}px`}
                      />
                      {caption && <span className={s.cap}>{caption}</span>}
                    </span>
                  </button>
                </div>
              );
            })}
          </HScroller>
        </div>
        <div className={s.cta}>
          <OpenButton variant="outline">{copy.highlights.cta}</OpenButton>
        </div>
      </div>
      {open !== null && <HighlightViewer items={items} start={open} onClose={() => setOpen(null)} />}
    </SceneSection>
  );
}
