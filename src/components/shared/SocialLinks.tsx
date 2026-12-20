import { site } from "@/data/site";
import { SocialIcon } from "./SocialIcons";

type Props = {
  /** icons: a row of round icon buttons. list: icon and handle on each line. */
  variant?: "icons" | "list";
  className?: string;
};

/** Links to the agency's profiles, from site.socials. Server component. */
export function SocialLinks({ variant = "icons", className = "" }: Props) {
  if (variant === "list") {
    return (
      <ul className={`m-0 list-none space-y-1 p-0 ${className}`}>
        {site.socials.map((s) => (
          <li key={s.id}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center gap-2 transition-colors duration-200 hover:text-deep">
              <SocialIcon id={s.id} width={16} height={16} />
              <span>{s.handle}</span>
              <span className="sr-only"> on {s.label}</span>
            </a>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul aria-label="Social media" className={`m-0 flex list-none items-center gap-2 p-0 ${className}`}>
      {site.socials.map((s) => (
        <li key={s.id}>
          <a
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${s.label}: ${s.handle}`}
            title={s.label}
            className="grid size-11 place-items-center rounded-full border border-line text-ink/80 transition-colors duration-200 hover:border-brand hover:bg-mint hover:text-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <SocialIcon id={s.id} width={18} height={18} />
          </a>
        </li>
      ))}
    </ul>
  );
}
