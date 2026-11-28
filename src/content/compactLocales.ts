import localeManifest from "../generated/compact-locales.json";
import englishContent from "../../content/compact/landing.json";
import app from "../../content/apps/compact.json";
import { COMPACT_BASE_PATH, compactAppStoreUrl } from "./compactRouteData";

export type CompactContent = typeof englishContent & {
  seo?: { title: string; description: string; ogImageAlt: string; keywords?: string[] };
};

export type CompactLocale = {
  locale: string;
  languageTag: string;
  ogLocale: string;
  prefix: string;
  appStoreCountry: string;
  appStoreName: string;
  currency: string;
  enabled: boolean;
  content: CompactContent;
};

const localized = localeManifest.locales as unknown as CompactLocale[];

export const englishCompactLocale: CompactLocale = {
  locale: "en",
  languageTag: "en-GB",
  ogLocale: "en_GB",
  prefix: COMPACT_BASE_PATH,
  appStoreCountry: "",
  appStoreName: app.appStoreName,
  currency: "USD",
  enabled: true,
  content: englishContent
};

// Draft translations are reviewable only in the development server.
export function reviewableCompactLocales() {
  return localized.filter((locale) => locale.enabled || import.meta.env.DEV);
}

export function openCompactLocales() {
  return localized.filter((locale) => locale.enabled);
}

export function compactLocaleById(id?: string) {
  return localized.find((locale) => locale.locale === id) ?? englishCompactLocale;
}

export function isCompactPath(pathname: string) {
  const path = pathname.replace(/\/+$/, "") || "/";
  return path === COMPACT_BASE_PATH || localized.some((locale) => path === locale.prefix);
}

export function compactStoreUrl(locale: CompactLocale) {
  return compactAppStoreUrl(app.appStoreUrl, locale.appStoreCountry || undefined);
}

export function compactHreflangAlternates(siteUrl: string) {
  const open = openCompactLocales();
  if (!open.length) return [];
  const href = (path: string) => `${siteUrl}${path}/`;
  return [
    { locale: "en", href: href(COMPACT_BASE_PATH) },
    ...open.map((locale) => ({ locale: locale.languageTag, href: href(locale.prefix) })),
    { locale: "x-default", href: href(COMPACT_BASE_PATH) }
  ];
}
