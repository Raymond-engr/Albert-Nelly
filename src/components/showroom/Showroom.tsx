import { DEFAULT_SECTION_ORDER, type SectionName, type Slots } from "@/types/slots";
import type { SiteContent } from "@/types/site-content";
import { ShowroomProviders } from "./Providers";

/**
 * Renders the Showroom from a map of slots. Main and every variant use this same
 * component, so any slot can be swapped without touching the page structure.
 */
export function Showroom({ slots, content, sectionOrder = DEFAULT_SECTION_ORDER }: { slots: Slots; content?: SiteContent; /** Order of the sections under the Hero. Optional; the default keeps every variant exactly as it was. */ sectionOrder?: readonly SectionName[] }) {
  const { Nav, Stage, Hero, Footer, WhatsAppFab, RegistrationPanel } = slots;
  return (
    <ShowroomProviders content={content}>
      <a href="#top" className="skip-link">Skip to content</a>
      <Nav />
      <Stage />
      <main id="top" data-inert-on-modal className="relative z-[1]">
        <Hero />
        {sectionOrder.map((name) => {
          const Section = slots[name];
          return <Section key={name} />;
        })}
      </main>
      <Footer />
      <WhatsAppFab />
      <RegistrationPanel />
    </ShowroomProviders>
  );
}
