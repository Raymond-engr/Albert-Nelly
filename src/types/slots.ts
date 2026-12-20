import type { ComponentType } from "react";

/** Every swappable part of the Showroom. All slots are prop-less. */
export const SLOT_NAMES = [
  "Nav",
  "Stage",
  "Hero",
  "About",
  "Services",
  "Schools",
  "Work",
  "Referral",
  "Partners",
  "Join",
  "Footer",
  "WhatsAppFab",
  "RegistrationPanel",
] as const;

export type SlotName = (typeof SLOT_NAMES)[number];

/** The content sections between the Hero and the Footer, in the order the Showroom renders them by default. */
export const DEFAULT_SECTION_ORDER = ["About", "Services", "Schools", "Work", "Referral", "Partners", "Join"] as const satisfies readonly SlotName[];
export type SectionName = (typeof DEFAULT_SECTION_ORDER)[number];
export type Slots = Record<SlotName, ComponentType>;
