import Join from "./Join";
import Highlights from "./Highlights";

/**
 * Main's Join slot: the Join section, then Highlights (which renders nothing until the control room has a published highlight).
 * Highlights is not a slot of its own, so the shared slot contract stays as it is.
 * To replace Join, change the Join import in this file.
 */
export default function JoinAndHighlights() {
  return (
    <>
      <Join />
      <Highlights />
    </>
  );
}
