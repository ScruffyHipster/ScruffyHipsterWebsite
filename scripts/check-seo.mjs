import { wrenRoutes } from "./wren-routes.mjs";
import { access, readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

const rootDir = new URL("../", import.meta.url).pathname;
await import("./generate-app-content.mjs");
const { legacyRedirects, publicRoutes, siteUrl, smartyColourRoutes, openCompactLocaleRoutes } = await import("./route-meta.mjs");
const { isIndexableRoute } = await import("./generate-sitemap.mjs");
const cmsContent = JSON.parse(
  await readFile(join(rootDir, "src", "generated", "cms-content.json"), "utf8")
);
const distDir = join(rootDir, "dist");
const trackerBasePath = "/breastfeeding-tracker";
const trackerArticleAppStoreUrl =
  "https://apps.apple.com/app/apple-store/id6754637800?pt=120062009&ct=seo_breast_bottle_pumping&mt=8";
const trackerLandingAppStoreUrl =
  "https://apps.apple.com/app/apple-store/id6754637800?pt=120062009&ct=seo_tracker_landing&mt=8";
const htmlAttributeUrl = (url) => url.replaceAll("&", "&amp;");
const trackerRoutes = publicRoutes.filter(
  (route) => route.path === trackerBasePath || route.path.startsWith(`${trackerBasePath}/`)
);
const expectedTrackerRouteCount =
  cmsContent.breastfeedingGuides.length + cmsContent.breastfeedingBlogPosts.length + 6;
const expectedPublishedRouteCount =
  13 +
  cmsContent.rewireArticles.length +
  cmsContent.breastfeedingGuides.length +
  cmsContent.breastfeedingBlogPosts.length +
  cmsContent.apps.filter((app) => !["breast-feeding-tracker", "rewire"].includes(app.slug)).length +
  cmsContent.privacyPolicies.length +
  cmsContent.standardPages.length +
  smartyColourRoutes.length +
  openCompactLocaleRoutes;

assert(
  smartyColourRoutes.length === 97,
  `Expected 97 SmartyColours library, pack and picture routes, found ${smartyColourRoutes.length}.`
);

assert(
  publicRoutes.length === expectedPublishedRouteCount,
  `Expected ${expectedPublishedRouteCount} published CMS routes, found ${publicRoutes.length}.`
);

assert(
  trackerRoutes.length === expectedTrackerRouteCount,
  `Expected ${expectedTrackerRouteCount} tracker routes, found ${trackerRoutes.length}.`
);

const sitemap = await readFile(join(distDir, "sitemap.xml"), "utf8");
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const indexableRoutes = [...publicRoutes, ...wrenRoutes].filter(isIndexableRoute);
const homepage = await readFile(join(distDir, "index.html"), "utf8");
assert(homepage.includes('rel="icon" type="image/x-icon" sizes="48x48" href="/favicon.ico"'), "The homepage is missing its favicon.");
const favicon = await readFile(join(distDir, "favicon.ico"));
assert(favicon.readUInt32LE(0) === 0x00010000 && favicon[6] === 48 && favicon[7] === 48, "The favicon is not a 48×48 ICO.");
assert(
  sitemapUrls.length === indexableRoutes.length,
  `Expected ${indexableRoutes.length} indexable sitemap URLs, found ${sitemapUrls.length}.`
);
assert(new Set(sitemapUrls).size === sitemapUrls.length, "Sitemap contains duplicate URLs.");

for (const route of wrenRoutes) {
  const html = await readFile(routeOutputPath(route.path), "utf8");
  const canonical = canonicalUrl(route.path);
  assertExpectedIndexing(route, html, canonical);
  assert(html.includes(`<link rel="canonical" href="${canonical}"`), `Wrong Wren canonical: ${route.path}`);
  assert((html.match(/<h1[ >]/g) || []).length === 1 && html.includes('id="join"'), `Missing Wren content: ${route.path}`);
  const schema = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert(schema && JSON.parse(schema[1])["@graph"]?.length, "Invalid Wren structured data");
  for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"#]*)/g)) {
    if (url.startsWith("/assets/")) await access(join(distDir,url));
    else assert(wrenRoutes.some(candidate=>candidate.path===url), `Broken Wren link: ${url}`);
  }
}

for (const route of publicRoutes) {
  const html = await readFile(routeOutputPath(route.path), "utf8");
  const canonical = canonicalUrl(route.path);

  assert(html.includes(`<link rel="canonical" href="${canonical}"`), `${route.path} has the wrong canonical.`);
  assertExpectedIndexing(route, html, canonical);
  assert(
    /<div id="root"><div class="site-shell(?:\s[^"]*)?">/.test(html),
    `${route.path} is missing server-rendered body HTML.`
  );
  assert(/<h1[\s>]/.test(html), `${route.path} is missing an initial HTML h1.`);
  assert(
    (html.match(/<h1[\s>]/g) || []).length === 1,
    `${route.path} must render exactly one h1.`
  );
  assert(
    !/<meta\s+name="keywords"/i.test(html),
    `${route.path} still renders a meta keywords tag.`
  );
  if (route.ogImage) {
    await access(join(distDir, route.ogImage.replace(/^\//, "")));
  }

  const jsonLdScripts = [
    ...html.matchAll(
      /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi
    )
  ];
  assert(jsonLdScripts.length > 0, `${route.path} has no structured data.`);
  for (const [, value] of jsonLdScripts) {
    JSON.parse(value);
  }

  const internalLinks = [...html.matchAll(/href="(\/[^"]*)"/g)].map(
    (match) => match[1]
  );
  for (const href of internalLinks) {
    const [path] = href.split(/[?#]/);
    if (path === "/favicon.ico" || path.startsWith("/assets/") || path.startsWith("/smarty-colours/")) {
      await access(join(distDir, path.replace(/^\//, "")));
      continue;
    }
    assert(
      path === "/" || path.endsWith("/"),
      `${route.path} links to non-canonical internal path ${href}.`
    );
    await access(routeOutputPath(path));
  }

  for (const candidate of publicRoutes) {
    if (candidate.path === "/") {
      continue;
    }
    const nonCanonicalLink = new RegExp(
      `href="${escapeRegExp(candidate.path)}(?=["#?])`
    );
    assert(
      !nonCanonicalLink.test(html),
      `${route.path} links to non-canonical path ${candidate.path}.`
    );
  }
}

const businessUrl = cmsContent.pages.home.smallBusiness.link.url;
assert(
  sitemapUrls.includes(canonicalUrl(businessUrl)),
  "The small business service page must be indexable and in the sitemap."
);
const homeHtml = await readFile(routeOutputPath("/"), "utf8");
const workshopHtml = await readFile(routeOutputPath(cmsContent.pages["ai-workshops"].route), "utf8");
const businessHtml = await readFile(routeOutputPath(businessUrl), "utf8");
assert(homeHtml.includes(`href="${businessUrl}"`), "The homepage must link to the small-business page.");
assert(
  homeHtml.includes(`href="${businessUrl}#power-hour"`) && businessHtml.includes('id="power-hour"'),
  "The homepage power-hour card must link to the small-business power hour."
);
assert(
  workshopHtml.includes(`href="${businessUrl}#workflow-setup"`) && businessHtml.includes('id="workflow-setup"'),
  "The workshops page must link directly to the small-business workflow setup."
);
assert(
  businessHtml.includes("£750 including VAT") && workshopHtml.includes("£750 including VAT"),
  "The small-business workflow setup must show its VAT-inclusive price on both entry points."
);
const session = cmsContent.pages["ai-workshops"].workshops.items.find((item) => item.showForSmallBusiness);
if (session) {
  const description = matchContent(businessHtml, /<meta name="description" content="([^"]+)"/, businessUrl);
  const main = matchContent(businessHtml, /<main>([\s\S]*?)<\/main>/, businessUrl);
  assert(
    description.includes(session.price) && main.includes(session.price) &&
      homeHtml.includes(session.price) && workshopHtml.includes(session.price),
    `Update the small business description and visible price to match the ${session.price} session.`
  );
}

assert(
  legacyRedirects.length === 39,
  `Expected 39 legacy redirects, found ${legacyRedirects.length}.`
);
const publicPathSet = new Set(publicRoutes.map((route) => canonicalPath(route.path)));
for (const [from, to] of legacyRedirects) {
  const redirectHtml = await readFile(routeOutputPath(from), "utf8");
  const canonicalTarget = canonicalPath(to);
  assert(
    publicPathSet.has(canonicalTarget),
    `Legacy redirect ${from} targets unpublished route ${to}.`
  );
  assert(
    redirectHtml.includes('content="noindex,follow"'),
    `Legacy redirect ${from} is missing noindex.`
  );
  assert(
    redirectHtml.includes(`<link rel="canonical" href="${canonicalUrl(to)}"`),
    `Legacy redirect ${from} has the wrong canonical target.`
  );
  assert(
    !sitemap.includes(`${siteUrl}${canonicalPath(from)}`),
    `Legacy redirect ${from} must not appear in the sitemap.`
  );
}

const seenTitles = new Set();
const seenDescriptions = new Set();

for (const route of trackerRoutes) {
  const outputPath = routeOutputPath(route.path);
  const html = await readFile(outputPath, "utf8");
  const canonical = canonicalUrl(route.path);

  assert(html.includes(`<link rel="canonical" href="${canonical}"`), `${route.path} has the wrong canonical.`);
  assertExpectedIndexing(route, html, canonical);
  assert(
    /<div id="root"><div class="site-shell(?:\s[^"]*)?">/.test(html),
    `${route.path} is missing server-rendered body HTML.`
  );
  assert(/<h1[\s>]/.test(html), `${route.path} is missing an initial HTML h1.`);
  assert(html.includes("BreadcrumbList"), `${route.path} is missing breadcrumb structured data.`);

  const title = matchContent(
    html,
    /<title(?:\s+[^>]*)?>([\s\S]*?)<\/title>/i,
    `${route.path} title`
  );
  const description = matchContent(
    html,
    /<meta name="description" content="([^"]+)"/i,
    `${route.path} description`
  );
  assert(!seenTitles.has(title), `${route.path} duplicates another tracker title.`);
  assert(!seenDescriptions.has(description), `${route.path} duplicates another tracker description.`);
  seenTitles.add(title);
  seenDescriptions.add(description);

  const jsonLdScripts = [
    ...html.matchAll(
      /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi
    )
  ];
  assert(jsonLdScripts.length > 0, `${route.path} has no structured data.`);
  for (const [, value] of jsonLdScripts) {
    JSON.parse(value);
  }

  const internalTrackerLinks = [
    ...html.matchAll(/href="(\/breastfeeding-tracker(?:\/[^"#?]*)?)(?:[#?][^"]*)?"/g)
  ].map((match) => match[1]);
  for (const href of internalTrackerLinks) {
    await access(routeOutputPath(href));
  }

  if (route.path === trackerBasePath) {
    assert(html.includes('"@type":"SoftwareApplication"'), "Tracker landing page is missing SoftwareApplication data.");
    assert(html.includes('"@type":"FAQPage"'), "Tracker landing page is missing FAQPage data.");
  } else if (
    route.path === `${trackerBasePath}/support` ||
    route.path === `${trackerBasePath}/blog`
  ) {
    assert(html.includes('"@type":"CollectionPage"'), `${route.path} is missing CollectionPage data.`);
  } else if (route.path === `${trackerBasePath}/milk-storage-calculator`) {
    const milk = cmsContent.pages["milk-storage-calculator"];
    assert(html.includes('"@type":"WebApplication"') && html.includes('"@type":"FAQPage"'), "Milk calculator is missing its application or FAQ schema.");
    assert(html.includes("Milk storage calculator") && html.includes("NHS storage guidance"), "Milk calculator must prerender the approved tool and guidance.");
    assert(html.includes("Private to this device") && html.includes("Every bag, in the iPhone app"), "Milk calculator is missing approved supporting content.");
    assert(html.includes(`href="${htmlAttributeUrl(milk.appStoreUrl)}"`), "Milk calculator App Store attribution is missing.");
    assert(!html.includes('name="apple-itunes-app"'), "Milk calculator must open directly on the tool.");
  } else if (route.path === `${trackerBasePath}/breastfeeding-timer`) {
    const timerAppStoreUrl = cmsContent.pages["breastfeeding-timer"].appStoreUrl;
    assert(html.includes('"@type":"WebApplication"'), "Breastfeeding timer is missing WebApplication data.");
    assert(html.includes('"@type":"FAQPage"'), "Breastfeeding timer is missing FAQPage data.");
    assert(
      /<div\b(?=[^>]*\bclass="bfw")(?=[^>]*\bdata-ready="false")(?=[^>]*\bdata-mode="idle")[^>]*>/.test(html),
      "Breastfeeding timer must server-render the idle timer."
    );
    assert(
      html.includes(`<h1 class="bfw-title">${cmsContent.pages["breastfeeding-timer"].timer.heading}</h1>`),
      "Breastfeeding timer has the wrong h1."
    );
    assert(
      !html.includes('name="apple-itunes-app"'),
      "Breastfeeding timer must not show the App Store banner before the timer is used."
    );
    assert(
      html.includes(`href="${htmlAttributeUrl(timerAppStoreUrl)}"`) &&
        new URL(timerAppStoreUrl).searchParams.get("ct") === "web_breastfeeding_timer",
      "Breastfeeding timer App Store links must use the web_breastfeeding_timer campaign."
    );
  } else if (route.path === `${trackerBasePath}/blog/editorial-disclosure`) {
    assert(html.includes('class="feeding-disclosure-page"'), "Blog disclosure is missing rendered content.");
    assert(html.includes('"@type":"WebPage"'), "Blog disclosure is missing WebPage data.");
  } else if (route.path.startsWith(`${trackerBasePath}/blog/`)) {
    assert(html.includes("feeding-blog-article-body"), `${route.path} is missing rendered blog content.`);
    assert(
      /class="feeding-article-body feeding-blog-article-body"[^>]*><h2[^>]*>/.test(html),
      `${route.path} does not begin its article body with an h2.`
    );
    assert(html.includes('"@type":"BlogPosting"'), `${route.path} is missing BlogPosting data.`);
  } else {
    assert(html.includes('class="feeding-article-body"'), `${route.path} is missing rendered guide content.`);
    assert(
      /class="feeding-article-body"[^>]*><h2[^>]*>/.test(html),
      `${route.path} does not begin its article body with an h2.`
    );
    assert(html.includes('"@type":"Article"'), `${route.path} is missing Article data.`);
  }
}

const legacyPath = "/apps/breast-feeding-tracker";
const legacyHtml = await readFile(routeOutputPath(legacyPath), "utf8");
assert(!sitemap.includes(`${siteUrl}${legacyPath}`), "Legacy tracker URL is still in the sitemap.");
assert(legacyHtml.includes('content="noindex,follow"'), "Legacy tracker redirect is missing noindex.");
assert(
  legacyHtml.includes(`<link rel="canonical" href="${canonicalUrl(trackerBasePath)}"`),
  "Legacy tracker redirect has the wrong canonical."
);

const rewireHtml = await readFile(routeOutputPath("/rewire"), "utf8");
assert(
  /<div id="root"><div class="site-shell(?:\s[^"]*)?">/.test(rewireHtml),
  "Rewire lost server-rendered body HTML."
);
assert(rewireHtml.includes("<h1>"), "Rewire lost its initial h1.");

const notFoundHtml = await readFile(join(distDir, "404.html"), "utf8");
assert(
  notFoundHtml.includes('content="noindex,follow"'),
  "The 404 page is missing noindex."
);
assert(/<h1[\s>]/.test(notFoundHtml), "The 404 page is missing its initial h1.");

const builtCssFiles = (await readdir(join(distDir, "assets"))).filter((file) =>
  file.endsWith(".css")
);
const builtCss = (
  await Promise.all(
    builtCssFiles.map((file) => readFile(join(distDir, "assets", file), "utf8"))
  )
).join("\n");
assert(
  builtCss.includes("@media (prefers-reduced-motion: reduce)"),
  "The production CSS is missing reduced-motion handling."
);

await access(join(distDir, "assets", "breastfeeding-tracker-og.png"));

const comparisonPath = `${trackerBasePath}/blog/best-breastfeeding-apps`;
const comparisonHtml = await readFile(routeOutputPath(comparisonPath), "utf8");
const comparisonTitle = matchContent(
  comparisonHtml,
  /<title(?:\s+[^>]*)?>([\s\S]*?)<\/title>/i,
  "comparison title"
);
const comparisonDescription = matchContent(
  comparisonHtml,
  /<meta name="description" content="([^"]+)"/i,
  "comparison description"
);
const comparisonJsonLd = [
  ...comparisonHtml.matchAll(
    /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi
  )
].map((match) => JSON.parse(match[1]));
const comparisonFaq = comparisonJsonLd.find((entry) => entry["@type"] === "FAQPage");
const comparisonArticle = comparisonJsonLd.find((entry) => entry["@type"] === "BlogPosting");
const expectedComparisonAlt =
  "Best Breastfeeding Apps 2026: Huckleberry, Nara Baby and Breastfeeding Tracker & Timer.";
const expectedComparisonAltHtml = expectedComparisonAlt.replace("&", "&amp;");
const requiredComparisonSources = [
  "https://apps.apple.com/gb/app/baby-feed-timer-breastfeeding/id395357581",
  "https://apps.apple.com/gb/app/baby-tracker-newborn-log/id779656557",
  "https://apps.apple.com/gb/app/breastfeeding-baby-tracker/id1038554631",
  "https://apps.apple.com/gb/app/huckleberry-baby-tracker/id1169136078",
  "https://huckleberrycare.com/product/free",
  "https://apps.apple.com/gb/app/nara-baby-pregnancy-tracker/id1444639029",
  "https://nara.com/pages/nara-baby-app-faqs",
  trackerArticleAppStoreUrl,
  "https://www.nhs.uk/baby/breastfeeding-and-bottle-feeding/breastfeeding/the-first-few-days/",
  "https://www.nhs.uk/baby/breastfeeding-and-bottle-feeding/breastfeeding-problems/enough-milk/",
  "https://www.unicef.org.uk/babyfriendly/baby-friendly-resources/relationship-building-resources/responsive-feeding-infosheet/"
];

assert(
  comparisonHtml.includes(
    "<h1>Best Breastfeeding Apps and Tracker Apps for iPhone in the UK (2026)</h1>"
  ),
  "Comparison guide has the wrong h1."
);
assert(
  (comparisonHtml.match(/<h1[\s>]/g) || []).length === 1,
  "Comparison guide must have exactly one h1."
);
assert(comparisonTitle.length < 60, "Comparison meta title must be under 60 characters.");
assert(
  comparisonDescription.length >= 150 && comparisonDescription.length <= 160,
  "Comparison meta description must be 150–160 characters."
);
assert(
  (comparisonHtml.match(/<div class="feeding-table-scroll"[^>]*tabindex="0"[^>]*>/g) || [])
    .length === 2,
  "Comparison guide must render two keyboard-scrollable table containers."
);
assert(
  (comparisonHtml.match(/<table><thead><tr>/g) || []).length === 2 &&
    (comparisonHtml.match(/<tbody>/g) || []).length === 2 &&
    comparisonHtml.includes('<th scope="col">'),
  "Comparison guide tables are not semantic."
);
const huckleberryHeadingIndex = comparisonHtml.indexOf("Best for Paid Sleep Predictions: Huckleberry");
const trackerHeadingIndex = comparisonHtml.indexOf("Our Pick for Feeding &amp; Milk Storage");
const naraHeadingIndex = comparisonHtml.indexOf("Best for a Shared Care Record: Nara Baby");
assert(
  trackerHeadingIndex !== -1 &&
    huckleberryHeadingIndex > trackerHeadingIndex &&
    naraHeadingIndex > huckleberryHeadingIndex,
  "Comparison product sections must order Breastfeeding Tracker, Huckleberry, then Nara Baby."
);
assert(
  (comparisonHtml.match(/<h2[^>]*class="feeding-product-heading">/g) || []).length === 3 &&
    (comparisonHtml.match(/class="feeding-inline-image"/g) || []).length === 3,
  "Comparison product sections must render three skimmable icon headings."
);
for (const iconPath of [
  "/assets/breastfeeding-app-comparison/huckleberry-icon.png",
  "/assets/BreastFeedingIcon.png",
  "/assets/breastfeeding-app-comparison/nara-baby-icon.png"
]) {
  assert(
    comparisonHtml.includes(`src="${iconPath}"`),
    `Comparison guide is missing product icon ${iconPath}.`
  );
  await access(join(distDir, iconPath.replace(/^\//, "")));
}
assert(comparisonArticle, "Comparison post is missing BlogPosting structured data.");
assert(
  comparisonArticle.url === canonicalUrl(comparisonPath),
  "Comparison BlogPosting data has the wrong canonical URL."
);
assert(
  comparisonArticle.datePublished === "2026-07-27",
  "Comparison BlogPosting data has the wrong publication date."
);
assert(comparisonFaq, "Comparison guide is missing FAQPage structured data.");
assert(
  comparisonFaq.mainEntity?.length === 6,
  "Comparison FAQPage data must contain six questions."
);
assert(
  !comparisonHtml.includes('class="feeding-article-cta"'),
  "Comparison guide should suppress the default promotional CTA."
);
assert(
  comparisonHtml.includes(
    `href="${htmlAttributeUrl(trackerArticleAppStoreUrl)}"`
  ),
  "Comparison guide is missing its calm inline App Store link."
);
for (const source of requiredComparisonSources) {
  assert(
    comparisonHtml.includes(`href="${htmlAttributeUrl(source)}"`),
    `Comparison guide is missing source ${source}.`
  );
}
assert(
  comparisonHtml.includes(
    '<meta property="og:image" content="https://scruffyhipster.com/assets/breastfeeding-apps-comparison-2026.png"'
  ) &&
    comparisonHtml.includes(`<meta property="og:image:alt" content="${expectedComparisonAltHtml}"`) &&
    comparisonHtml.includes(`<meta name="twitter:image:alt" content="${expectedComparisonAltHtml}"`),
  "Comparison guide is missing dedicated social image metadata."
);

const comparisonImage = await readFile(
  join(distDir, "assets", "breastfeeding-apps-comparison-2026.png")
);
assert(
  comparisonImage.readUInt32BE(16) === 1200 && comparisonImage.readUInt32BE(20) === 630,
  "Comparison social image must be 1200×630."
);

const multiMethodPath = `${trackerBasePath}/support/breastfeeding-bottle-pumping-tracker`;
const multiMethodHtml = await readFile(routeOutputPath(multiMethodPath), "utf8");
const multiMethodJsonLd = [
  ...multiMethodHtml.matchAll(
    /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi
  )
].map((match) => JSON.parse(match[1]));
assert(
  multiMethodHtml.includes(
    "<h1>Track Breastfeeding, Bottles and Pumping in One App</h1>"
  ),
  "Multi-method support article has the wrong h1."
);
assert(
  multiMethodHtml.includes('class="feeding-article-screenshot"') &&
    multiMethodHtml.includes(
      'src="/assets/breastfeedingScreenShots/03-history-dark-iphone-6.9.png"'
    ) &&
    multiMethodHtml.includes(
      'src="/assets/breastfeedingScreenShots/04-milk-dark-iphone-6.9.png"'
    ),
  "Multi-method support article is missing its product screenshots."
);
assert(
  multiMethodJsonLd.some((entry) => entry["@type"] === "Article") &&
    multiMethodJsonLd.some((entry) => entry["@type"] === "BreadcrumbList"),
  "Multi-method support article is missing Article or Breadcrumb structured data."
);
assert(
  multiMethodJsonLd.find((entry) => entry["@type"] === "FAQPage")?.mainEntity?.length === 6,
  "Multi-method support article must expose six FAQ questions."
);
assert(
  multiMethodHtml.includes('data-app-store-placement="guide"'),
  "Multi-method support article is missing tracked App Store attribution."
);
assert(
  multiMethodHtml.includes(`href="${htmlAttributeUrl(trackerArticleAppStoreUrl)}"`),
  "Multi-method support article has the wrong attributed App Store URL."
);

const landingHtml = await readFile(routeOutputPath(trackerBasePath), "utf8");
assert(
  landingHtml.includes(`href="${htmlAttributeUrl(trackerLandingAppStoreUrl)}"`),
  "Tracker landing page has the wrong attributed App Store URL."
);
const supportHtml = await readFile(routeOutputPath(`${trackerBasePath}/support`), "utf8");
const combiHtml = await readFile(
  routeOutputPath(`${trackerBasePath}/blog/moving-from-breastfeeding-to-combi-feeding`),
  "utf8"
);
for (const [label, html] of [
  ["landing", landingHtml],
  ["support index", supportHtml],
  ["comparison", comparisonHtml],
  ["combi-feeding story", combiHtml]
]) {
  assert(
    html.includes(
      'href="/breastfeeding-tracker/support/breastfeeding-bottle-pumping-tracker/"'
    ),
    `${label} is missing its link to the multi-method support article.`
  );
}
assert(
  comparisonHtml.includes('data-app-store-placement="blog"'),
  "Comparison App Store links are missing blog attribution."
);

console.log(
  `SEO and CMS checks passed for ${publicRoutes.length} public routes, ${indexableRoutes.length} sitemap URLs, ${trackerRoutes.length} tracker routes, ${legacyRedirects.length} legacy redirects, assets, links, and structured data.`
);

function assertExpectedIndexing(route, html, canonical) {
  const expectedRobots = route.robots || "index,follow";
  assert(html.includes(`<meta name="robots" content="${expectedRobots}"`), `${route.path} has the wrong indexing directive.`);
  assert(isIndexableRoute(route) === sitemapUrls.includes(canonical), `${route.path} sitemap inclusion must match its indexing directive.`);
}

function routeOutputPath(path) {
  if (path === "/") {
    return join(distDir, "index.html");
  }
  const relativePath = path.replace(/^\//, "");
  return relativePath.endsWith(".html")
    ? join(distDir, relativePath)
    : join(distDir, relativePath, "index.html");
}

function canonicalUrl(path) {
  const canonicalPath = path === "/" ? "" : `${path.replace(/\/+$/, "")}/`;
  return `${siteUrl}${canonicalPath}`;
}

function canonicalPath(path) {
  return path === "/" ? "/" : `${path.replace(/\/+$/, "")}/`;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchContent(value, pattern, label) {
  const match = value.match(pattern);
  assert(match?.[1], `Could not read ${label}.`);
  return match[1];
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}
