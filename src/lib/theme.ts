/**
 * Site theme, set by NEXT_PUBLIC_THEME. It is read at build time, so changing it needs a restart (dev) or a rebuild.
 * - unset (or any other value): dark on every page, whatever the device prefers
 * - light: light on every page
 * - dynamic: follows the device, as the site did before
 *
 * CSS gets the theme from <html data-theme> (src/app/layout.tsx) and the tokens in globals.css.
 * Code that has to pick colours itself calls isDarkTheme(). It must never read
 * matchMedia("(prefers-color-scheme: dark)") directly, because that ignores this setting.
 */
export type ThemeSetting = "dark" | "light" | "dynamic";

function read(): ThemeSetting {
  const v = process.env.NEXT_PUBLIC_THEME?.trim().toLowerCase();
  return v === "light" || v === "dynamic" ? v : "dark";
}

export const themeSetting: ThemeSetting = read();

let device: MediaQueryList | undefined;

/** True while the page shows the dark theme. Browser only. */
export function isDarkTheme(): boolean {
  if (themeSetting !== "dynamic") return themeSetting === "dark";
  return (device ??= matchMedia("(prefers-color-scheme: dark)")).matches;
}
