import Join from "./Join";
import Highlights from "./Highlights";

/**
 * Main's Join slot: the Join section, then Highlights (which renders nothing until the control room has a published highlight).
 * Highlights is not a slot of its own, so the variants and the shared slot contract stay as they are.
 * To swap Join from a variant, change the Join import in this file.
 */
export default function JoinAndHighlights() {
  return (
    <>
      <Join />
      <Highlights />
    </>
  );
}
