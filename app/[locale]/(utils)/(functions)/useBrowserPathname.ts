import { usePathname } from "next/navigation"
import i18nConfig from "@/i18nConfig"

const defaultLocalePrefix = new RegExp(`^/${i18nConfig.defaultLocale}(?=/|$)`)

/**
 * Pathname as the browser shows it. A prebuilt default-locale page is rendered as `/en/...` while
 * the browser hides that prefix, so the raw pathname makes prebuilt and hydrated markup disagree.
 */
export function useBrowserPathname() {
  return usePathname().replace(defaultLocalePrefix, "") || "/"
}
