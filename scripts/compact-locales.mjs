import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";

// Compact Mirror landing translations follow the Breastfeeding Tracker locale
// pattern: one manifest per locale, release gates that must all be true before
// a locale is routed, prerendered, listed in hreflang or added to the sitemap.
export const compactLocaleIds = ["de-DE", "fr-FR", "es-ES", "it", "nl-NL", "pl", "el"];
export const compactReleaseGates = [
  "translationSourcesComplete",
  "nativeEditorialReview",
  "sourceFactReview",
  "appStoreLocalizationLive"
];
// The owner can publish a locale before a native speaker has read it. The waiver is
// dated and leaves nativeEditorialReview false, so the outstanding review stays visible.
const isReleased = (release) => compactReleaseGates.every((gate) =>
  release[gate] === true || (gate === "nativeEditorialReview" && Boolean(release.nativeReviewWaivedOn)));
// Values that identify assets, anchors or demo state rather than copy.
const invariantKeys = new Set([
  "id", "href", "src", "number", "feature", "panel", "time",
  "statusTime", "zoomSuffix", "statusIcons", "detail@resolutions", "label@resolutions"
]);

export async function generateCompactLocaleManifest({ rootDir, generatedDir }) {
  const localesDir = join(rootDir, "content", "compact", "locales");
  const english = JSON.parse(await readFile(join(rootDir, "content", "compact", "landing.json"), "utf8"));
  const locales = [];
  for (const locale of compactLocaleIds) {
    const manifestPath = join(localesDir, locale, "manifest.json");
    const landingPath = join(localesDir, locale, "landing.json");
    assert(existsSync(manifestPath), `Missing Compact locale manifest ${manifestPath}.`);
    assert(existsSync(landingPath), `Missing Compact locale landing ${landingPath}.`);
    const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    const content = JSON.parse(await readFile(landingPath, "utf8"));
    assert(manifest.locale === locale, `${locale} Compact manifest has the wrong locale.`);
    assert(/^[a-z]{2}(?:-[A-Z]{2})?$/.test(manifest.languageTag), `${locale} has an invalid language tag.`);
    assert(/^[a-z]{2}_[A-Z]{2}$/.test(manifest.ogLocale), `${locale} has an invalid og:locale.`);
    assert(/^\/[a-z]{2}\/compact$/.test(manifest.prefix), `${locale} must use a /xx/compact prefix.`);
    assert(/^[a-z]{2}$/.test(manifest.appStoreCountry), `${locale} needs an App Store country.`);
    assert(typeof manifest.appStoreName === "string" && manifest.appStoreName.includes("Compact"), `${locale} needs its App Store name.`);
    assert(manifest.release && typeof manifest.release === "object", `${locale} is missing release gates.`);
    for (const gate of compactReleaseGates) {
      assert(typeof manifest.release[gate] === "boolean", `${locale}.${gate} must be boolean.`);
    }
    assert(
      manifest.release.nativeReviewWaivedOn === undefined || /^\d{4}-\d{2}-\d{2}$/.test(manifest.release.nativeReviewWaivedOn),
      `${locale}.nativeReviewWaivedOn must be a YYYY-MM-DD date.`
    );
    assertShape(english, content, locale);
    for (const key of ["title", "description", "ogImageAlt"]) {
      assert(typeof content.seo?.[key] === "string" && content.seo[key].trim(), `${locale}.seo.${key} is required.`);
    }
    assert(content.brand === english.brand, `${locale}: the brand name must stay "${english.brand}".`);
    locales.push({
      ...manifest,
      enabled: isReleased(manifest.release),
      content
    });
  }
  assert(new Set(locales.map((locale) => locale.prefix)).size === locales.length, "Compact locale prefixes must be unique.");
  await mkdir(generatedDir, { recursive: true });
  await writeFile(
    join(generatedDir, "compact-locales.json"),
    `${JSON.stringify({ generatedAt: new Date().toISOString(), locales }, null, 2)}\n`,
    "utf8"
  );
  return locales;
}

function assertShape(source, translation, path, parentKey = "") {
  if (Array.isArray(source)) {
    assert(Array.isArray(translation) && translation.length === source.length, `${path} has incomplete coverage.`);
    source.forEach((value, index) => assertShape(value, translation[index], `${path}.${index}`, parentKey));
  } else if (source && typeof source === "object") {
    assert(translation && typeof translation === "object", `${path} is missing.`);
    for (const [key, value] of Object.entries(source)) {
      const invariant = invariantKeys.has(key) || invariantKeys.has(`${key}@${parentKey}`);
      if (invariant) assert(translation[key] === value, `${path}.${key} must match the English source.`);
      else assertShape(value, translation[key], `${path}.${key}`, key);
    }
  } else if (typeof source === "string") {
    assert(typeof translation === "string" && translation.trim(), `${path} is empty.`);
  } else {
    assert(translation === source, `${path} must match the English source.`);
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
