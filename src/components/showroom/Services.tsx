"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { OpenButton } from "@/components/shared/OpenButton";
import { SceneSection } from "@/components/shared/SceneSection";
import { copy } from "@/data/copy";
import { useSiteContent } from "@/providers/SiteContentProvider";
import type { SceneId } from "@/types/scene";
import s from "./Services.module.css";

// The row's 3D is its own canvas, loaded after first paint and only once the row is near the screen. Until it is ready (and when WebGL is missing) each card shows a flat icon.
const ServicesGL = dynamic(() => import("./ServicesGL"), { ssr: false });

/** What we do shows four services, in this order. It is fixed here, so the Control Room's order cannot rearrange it. School Websites has its own section (Schools). */
const SHOWN: SceneId[] = ["dev", "wire", "shp", "cv"];

/**
 * Four cards in one row (two by two on tablets, stacked on phones). Each card has an art box; ServicesGL draws that card's 3D object on it,
 * and the object assembles and scatters as the card moves through the screen. The section is a veil section: the Stage's fixed object fades out
 * while this row is on screen, then the school cap takes over as Schools arrives.
 */
export default function Services() {
  const { services } = useSiteContent();
  const shown = SHOWN.flatMap((id) => services.find((x) => x.scene === id) ?? []);
  const row = useRef<HTMLDivElement>(null);
  const lit = useRef(-1); // the card whose 3D object is highlighted (hovered, focused, or centred on a phone); -1 for none
  const [active, setActive] = useState(-1);
  const [near, setNear] = useState(false);
  const [gx, setGx] = useState(false);
  const [gl, setGl] = useState(false);
  const ready = useCallback(() => setGl(true), []);

  const light = (i: number) => {
    lit.current = i;
    setActive(i);
  };

  // Capabilities are read once, after first paint, so text and buttons never wait for 3D. The 3D itself waits until the row is near the screen.
  useEffect(() => {
    const id = setTimeout(() => {
      let ok = false;
      try { ok = !!document.createElement("canvas").getContext("webgl"); } catch { /* no WebGL */ }
      setGx(ok);
    }, 200);
    const el = row.current;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "800px 0px" });
    if (el) io.observe(el);
    return () => { clearTimeout(id); io.disconnect(); };
  }, []);

  // Phones have no hover: the card in the middle of the screen lights up its object.
  useEffect(() => {
    const el = row.current;
    if (!el || !matchMedia("(pointer: coarse)").matches) return;
    const cards = [...el.querySelectorAll("article")];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { lit.current = cards.indexOf(e.target as HTMLElement); setActive(lit.current); } }),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [shown.length]);

  return (
    <SceneSection scene="sch" veil id="services" className={`section ${s.sec}`}>
      <div className="wrap">
        <h2>{copy.services.title}</h2>
        <div className={s.row} ref={row}>
          {near && gx && <ServicesGL row={row} ids={shown.map((x) => x.scene)} lit={lit} onReady={ready} />}
          {shown.map((sv, i) => (
            <article
              key={sv.scene}
              className={`card ${s.svc} ${active === i ? s.act : ""}`}
              onMouseEnter={() => light(i)}
              onMouseLeave={() => { lit.current = -1; }}
              onFocus={() => light(i)}
              onBlur={() => { lit.current = -1; }}
            >
              <div className={`${s.art} ${gl ? s.gl : ""}`} data-svc-art="" aria-hidden="true">
                <i className={`${s.ic} ${s[`ic${i}`]}`} />
              </div>
              <h3>{sv.title}</h3>
              {sv.badge && <span className={s.badge}>{sv.badge}</span>}
              <p>{sv.description}</p>
              <p className="note">For: {sv.audience}</p>
              {sv.price && <p className="price">{sv.price}</p>}
              <OpenButton type="hire" ctx={sv.title} variant="brand">Talk to us</OpenButton>
            </article>
          ))}
        </div>
      </div>
    </SceneSection>
  );
}
