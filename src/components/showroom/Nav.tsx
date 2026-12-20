"use client";

import { useEffect, useState } from "react";
import { Logo } from "@/components/shared/Logo";
import { OpenButton } from "@/components/shared/OpenButton";
import { site } from "@/data/site";
import s from "./Nav.module.css";

export default function Nav() {
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);
  const [activeHref, setActiveHref] = useState<string>("");

  useEffect(() => {
    const onScroll = () => {
      setSolid(scrollY > 40);
      if (scrollY < 180) setActiveHref("");
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = site.mainNav.map((l) => l.href.replace(/^#/, ""));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveHref(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.25, 0.5] }
    );

    elements.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!menu) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      removeEventListener("keydown", onKey);
    };
  }, [menu]);

  return (
    <>
      <nav data-inert-on-modal className={`${s.nav} ${solid ? s.solid : ""}`} aria-label="Main">
        <a className={s.logo} href="#top" aria-label={`${site.name} Digital Services, back to top`}><Logo aria-hidden="true" role="presentation" aria-label={undefined} /></a>
        <div className={s.links}>
          {site.mainNav.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={activeHref === l.href ? s.active : undefined}
              aria-current={activeHref === l.href ? "location" : undefined}
            >
              {l.label}
            </a>
          ))}
          <OpenButton variant="dark">Start a conversation</OpenButton>
        </div>
        <button type="button" className={s.burger} aria-label="Open menu" aria-expanded={menu} aria-controls="mobile-menu" onClick={() => setMenu(true)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M3 7h18M3 17h18" /></svg>
        </button>
      </nav>
      {menu && (
        <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu" className={s.menu}>
          <div className={s.menuTop}>
            <span className={s.logo}><Logo /></span>
            <button type="button" className={s.burger} style={{ display: "inline-flex" }} aria-label="Close menu" onClick={() => setMenu(false)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M5 5l14 14M19 5L5 19" /></svg>
            </button>
          </div>
          <nav aria-label="Sections">
            {site.mainNav.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className={activeHref === l.href ? s.active : undefined}
                onClick={() => setMenu(false)}
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className={s.menuActions}>
            <OpenButton variant="sun" big onClick={() => setMenu(false)}>Start a conversation</OpenButton>
          </div>
        </div>
      )}
    </>
  );
}
