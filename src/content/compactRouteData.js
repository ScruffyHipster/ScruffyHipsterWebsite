// Shared by the Compact Mirror page (Helmet) and scripts/route-meta.mjs (prerender),
// so the structured data in static HTML matches the hydrated page.
export const COMPACT_BASE_PATH = "/compact";

export function compactAppStoreUrl(appStoreUrl, country) {
  if (!country) return appStoreUrl;
  const url = new URL(appStoreUrl);
  url.pathname = url.pathname.replace(/^\/[a-z]{2}\//, `/${country}/`);
  return url.toString();
}

export function compactJsonLd({ app, content, seo, path, siteUrl, appStoreUrl, appStoreName, inLanguage, currency = "USD" }) {
  const url = `${siteUrl}${path.replace(/\/+$/, "")}/`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: seo.title,
      description: seo.description,
      url,
      inLanguage
    },
    {
      "@context": "https://schema.org",
      "@type": "MobileApplication",
      name: appStoreName,
      alternateName: app.name,
      applicationCategory: app.applicationCategory,
      operatingSystem: app.operatingSystem,
      description: seo.description,
      url,
      image: `${siteUrl}${app.icon}`,
      downloadUrl: appStoreUrl,
      inLanguage,
      offers: { "@type": "Offer", price: "0", priceCurrency: currency }
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage,
      mainEntity: content.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer }
      }))
    }
  ];
}
