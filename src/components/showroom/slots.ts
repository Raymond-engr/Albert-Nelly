import type { SectionName, Slots } from "@/types/slots";
import Nav from "./Nav";
import Stage from "./Stage";
import Hero from "./Hero";
import About from "./About";
import Services from "./Services";
import Schools from "./Schools";
import Work from "./Work";
import Referral from "./Referral";
import Partners from "./Partners";
import Join from "./JoinAndHighlights"; // Join, then Highlights (hidden until the control room has one). The Join section itself is in Join.tsx
import Footer from "./Footer";
import WhatsAppFab from "./WhatsAppFab";
import RegistrationPanel from "./RegistrationPanel";

/** The live site. Each slot is one part of the page; see docs/SLOTS.md. */
export const mainSlots: Slots = {
  Nav, Stage, Hero, About, Services, Schools, Work, Referral, Partners, Join, Footer, WhatsAppFab, RegistrationPanel,
};

/**
 * Order of the sections on the live page. Selected Work comes before School packages here,
 * which differs from the default order in src/types/slots.ts. The Stage follows the DOM order,
 * so the scenes declared by the sections (see Work.tsx) must follow this order too.
 */
export const mainSectionOrder: readonly SectionName[] = ["About", "Services", "Work", "Schools", "Referral", "Partners", "Join"];
