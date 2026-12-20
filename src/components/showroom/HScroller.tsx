"use client";

import { Children, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { copy } from "@/data/copy";
import type { MotionMode } from "@/types/motion";
import s from "./HScroller.module.css";

const ui = copy.work.ui;
/** A pointer press on any of these belongs to the card, not to the drag. */
const NO_DRAG = "button, a, input, select, textarea, label, summary, [role='slider'], [data-nodrag]";

type Props = {
  /** Names the scrolling region for screen readers, for example "Design projects". */
  label: string;
  mode: MotionMode;
  /** "stretch" gives every card the height of the tallest one. "start" lets each card keep its own height. */
  align?: "stretch" | "start";
  /** "cards" (default): every item is the same width, 3, 2 or 1.15 in view. "free": each item keeps the width of its content, and a row that fits is centred. */
  size?: "cards" | "free";
  /** Space between items in px. Default 16. */
  gap?: number;
  /** 0 to 1: how far the row has scrolled. Called while it scrolls, and with 0 when the row goes away. Used by Work to nudge the dimmed 3D. */
  onProgress?: (p: number) => void;
  children: ReactNode;
};

/**
 * A row of cards that scrolls sideways. How many fit comes from CSS (3 on desktop, 2 on tablet, one plus a sliver of the next on a phone),
 * so a row that fits shows no scroller chrome at all and its cards simply share the width.
 *
 * Touch swipes and trackpads scroll natively. A mouse can drag (not from a button, link, slider or [data-nodrag] area). Arrows show from 600 px up.
 * Full mode: cards at the edges sit back a little (scale and fade, driven by scroll). Light: snapping and arrows only. Still: no smooth scrolling, no effects.
 */
export function HScroller({ label, mode, align = "stretch", size = "cards", gap, onProgress, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [fits, setFits] = useState(true);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const modeRef = useRef(mode);
  const report = useRef(onProgress);
  const raf = useRef(0);
  const drag = useRef<{ x: number; left: number; on: boolean } | null>(null);

  useEffect(() => {
    modeRef.current = mode;
    report.current = onProgress;
  });

  const behavior = (): ScrollBehavior => (modeRef.current === "still" ? "auto" : "smooth");

  /** Reads the scroll position and writes everything that depends on it. Only the two arrow states go through React. */
  const sync = useCallback(() => {
    const t = track.current;
    const r = root.current;
    if (!t || !r) return;
    const max = t.scrollWidth - t.clientWidth;
    const fit = max <= 2;
    const p = fit ? 0 : Math.min(1, Math.max(0, t.scrollLeft / max));
    r.style.setProperty("--p", p.toFixed(4));
    r.style.setProperty("--vw", (t.scrollWidth ? t.clientWidth / t.scrollWidth : 1).toFixed(4));
    setFits(fit);
    setAtStart(t.scrollLeft <= 2);
    setAtEnd(fit || t.scrollLeft >= max - 2);
    report.current?.(p);
    if (modeRef.current !== "full" || fit) return;
    // Full: the part of a card that is outside the visible row decides how far it sits back (0 inside, 1 out).
    for (const c of Array.from(t.children) as HTMLElement[]) {
      const left = c.offsetLeft - t.scrollLeft;
      const inside = Math.min(left + c.offsetWidth, t.clientWidth) - Math.max(left, 0);
      c.style.setProperty("--e", (1 - Math.min(1, Math.max(0, inside / c.offsetWidth))).toFixed(3));
    }
  }, []);

  const queue = useCallback(() => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(sync);
  }, [sync]);

  const count = Children.count(children);
  useEffect(() => {
    const t = track.current;
    if (!t) return;
    const ro = new ResizeObserver(queue);
    ro.observe(t);
    for (const c of Array.from(t.children)) ro.observe(c);
    queue();
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf.current);
      report.current?.(0);
    };
  }, [queue, count]);

  // Leaving Full clears the edge effect, so nothing stays dimmed.
  useEffect(() => {
    const t = track.current;
    if (!t) return;
    if (mode !== "full") for (const c of Array.from(t.children) as HTMLElement[]) c.style.removeProperty("--e");
    else queue();
  }, [mode, queue]);

  const step = (dir: 1 | -1) => {
    const t = track.current;
    const first = t?.children[0] as HTMLElement | undefined;
    if (!t || !first) return;
    const next = t.children[1] as HTMLElement | undefined;
    const by = next ? next.offsetLeft - first.offsetLeft : first.offsetWidth;
    t.scrollBy({ left: dir * by, behavior: behavior() });
  };

  // Mouse drag. Touch and trackpad scroll natively, so only a mouse needs this.
  const down = (e: React.PointerEvent<HTMLDivElement>) => {
    const t = track.current;
    if (!t || e.pointerType !== "mouse" || e.button !== 0 || fits) return;
    if ((e.target as HTMLElement).closest(NO_DRAG)) return;
    drag.current = { x: e.clientX, left: t.scrollLeft, on: false };
  };
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const t = track.current;
    if (!d || !t) return;
    const dx = e.clientX - d.x;
    if (!d.on && Math.abs(dx) < 5) return;
    if (!d.on) {
      d.on = true;
      t.setPointerCapture(e.pointerId);
      t.classList.add(s.dragging);
    }
    t.scrollLeft = d.left - dx;
  };
  const up = () => {
    const d = drag.current;
    const t = track.current;
    drag.current = null;
    if (!d?.on || !t) return;
    t.classList.remove(s.dragging);
    // Settle on the nearest card, as a swipe would.
    const kids = Array.from(t.children) as HTMLElement[];
    const to = kids.reduce((best, c) => (Math.abs(c.offsetLeft - t.scrollLeft) < Math.abs(best - t.scrollLeft) ? c.offsetLeft : best), 0);
    t.scrollTo({ left: to, behavior: behavior() });
  };

  const cls = [s.root, mode === "full" ? s.full : "", mode === "still" ? s.still : "", align === "start" ? s.start : "", size === "free" ? s.free : "", fits ? s.fits : ""].filter(Boolean).join(" ");

  return (
    <div ref={root} className={cls} style={{ "--p": 0, "--vw": 1, "--gap": gap ? `${gap}px` : undefined } as CSSProperties}>
      <div
        ref={track}
        className={s.track}
        role="region"
        aria-label={label}
        tabIndex={fits ? undefined : 0}
        onScroll={queue}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {Children.toArray(children).map((c, i) => <div key={i} className={s.item}>{c}</div>)}
      </div>
      {!fits && (
        <div className={s.foot}>
          <div className={s.bar} aria-hidden="true"><i /></div>
          <div className={s.nav}>
            <button type="button" className={s.arrow} aria-label={ui.scrollPrev} disabled={atStart} onClick={() => step(-1)}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <button type="button" className={s.arrow} aria-label={ui.scrollNext} disabled={atEnd} onClick={() => step(1)}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
