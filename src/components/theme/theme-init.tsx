/**
 * Aplica o tema antes da hidratação para evitar flash (FOUC).
 * Mantido como script inline puro: sem dependências, roda síncrono no <head>.
 */
export const THEME_STORAGE_KEY = "flowpulse-theme";

export type ThemePreference = "light" | "dark";

export function ThemeInit(): React.ReactElement {
  const script = `(function(){try{var k=${JSON.stringify(THEME_STORAGE_KEY)};var s=localStorage.getItem(k);var d=s==="dark"||((!s||s==="system")&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;
  // biome-ignore lint/security/noDangerouslySetInnerHTML: script estático sem dado externo
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
