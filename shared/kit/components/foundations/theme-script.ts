export const THEME_KEY = "kit-theme";

export type ThemePreference = "system" | "light" | "dark";

/**
 * A script for the <head> that sets the theme before the first paint, so there is no flash. It reads the saved
 * preference (light, dark or system), resolves "system" from the operating system, and writes data-theme (what the
 * tokens read) and data-theme-pref (what the switch shows) on <html>.
 *
 *   <script dangerouslySetInnerHTML={{ __html: themeScript("system") }} />
 */
export function themeScript(defaultPreference: ThemePreference = "system"): string {
  return `(function(){try{var p=localStorage.getItem("${THEME_KEY}")||"${defaultPreference}";if(p!=="light"&&p!=="dark")p="system";var t=p==="system"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):p;var d=document.documentElement;d.dataset.theme=t;d.dataset.themePref=p}catch(e){}})()`;
}
