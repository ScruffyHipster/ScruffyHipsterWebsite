import { readFileSync } from "node:fs";
import { join } from "node:path";
import { makeSmartyColourRoutes } from "../src/content/smartyColourRouteData.js";
import { withKitBrand } from "../src/content/kitTitle.js";
import { compactAppStoreUrl, compactJsonLd } from "../src/content/compactRouteData.js";

const rootDir = new URL("../", import.meta.url).pathname;
const cms = readGeneratedJson("cms-content.json");
const rewireRating = readGeneratedJson("rewire-app-store-rating.json");
const compactLocales = readGeneratedJson("compact-locales.json").locales;
const compactLanding = JSON.parse(readFileSync(join(rootDir, "content", "compact", "landing.json"), "utf8"));
const {
  site,
  pages,
  apps,
  privacyPolicies,
  standardPages,
  rewire,
  breastfeedingTracker,
  rewireArticles,
  breastfeedingGuides,
  breastfeedingBlogPosts
} = cms;

export const siteUrl =
  process.env.VITE_SITE_URL?.replace(/\/$/, "") || site.domain.replace(/\/$/, "");

const smartyColourCatalogue = JSON.parse(
  readFileSync(join(rootDir, "content", "smarty-colours", "catalogue.json"), "utf8")
);
export const smartyColourRoutes = makeSmartyColourRoutes(smartyColourCatalogue, siteUrl);

const absoluteRouteUrl = (path) => {
  const canonicalPath = path === "/" ? "" : `${path.replace(/\/+$/, "")}/`;
  return `${siteUrl}${canonicalPath}`;
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.companyName,
  legalName: site.legalName,
  url: siteUrl,
  email: site.supportEmail
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: site.companyName,
  url: siteUrl,
  description: site.websiteDescription
};

const webPageJsonLd = (path, seo) => ({
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: seo.title,
  url: absoluteRouteUrl(path),
  description: seo.description
});

const softwareApplicationJsonLd = (app, path) => {
  const structuredData = app.structuredData || {};
  const featureList = structuredData.featureList || app.seoFeatureList;
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: app.name,
    applicationCategory: app.applicationCategory || "MobileApplication",
    ...(structuredData.applicationSubCategory || app.seoApplicationSubCategory
      ? {
          applicationSubCategory:
            structuredData.applicationSubCategory || app.seoApplicationSubCategory
        }
      : {}),
    operatingSystem: app.operatingSystem || "iOS",
    description: structuredData.description || app.shortDescription,
    url: absoluteRouteUrl(path),
    image: `${siteUrl}${app.icon}`,
    ...(app.appStoreUrl !== "#" ? { downloadUrl: app.appStoreUrl } : {}),
    ...(featureList ? { featureList } : {}),
    ...(app.slug === "rewire" && typeof rewireRating.rating === "number"
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: rewireRating.rating,
            ratingCount: rewireRating.ratingCount || 1,
            bestRating: 5,
            worstRating: 1
          }
        }
      : {}),
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD"
    }
  };
};

const blogPostingJsonLd = (post, path) => ({
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: post.title,
  description: post.description,
  datePublished: post.publishedAt,
  ...(post.updatedAt ? { dateModified: post.updatedAt } : {}),
  image: `${siteUrl}${post.ogImage}`,
  url: absoluteRouteUrl(path)
});

const articleJsonLd = (article, path) => ({
  "@context": "https://schema.org",
  "@type": "Article",
  headline: article.title,
  description: article.description,
  datePublished: article.publishedAt,
  ...(article.updatedAt ? { dateModified: article.updatedAt } : {}),
  image: `${siteUrl}${article.ogImage}`,
  url: absoluteRouteUrl(path),
  author: {
    "@type": "Organization",
    name: site.companyName,
    url: siteUrl
  },
  about: {
    "@type": "SoftwareApplication",
    name: breastfeedingTracker.softwareApplication.name,
    url: absoluteRouteUrl(breastfeedingTracker.route)
  }
});

const breadcrumbJsonLd = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    item: item.url
  }))
});

const faqPageJsonLd = (items) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer
    }
  }))
});

const rewireSoftwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: rewire.softwareApplication.name,
  applicationCategory: rewire.softwareApplication.applicationCategory,
  applicationSubCategory: rewire.softwareApplication.applicationSubCategory,
  operatingSystem: rewire.appStoreFacts.minimumOsVersion,
  description: rewire.softwareApplication.description,
  url: absoluteRouteUrl(rewire.route),
  image: `${siteUrl}${rewire.seo.ogImage}`,
  downloadUrl: rewireRating.storeUrl || rewire.appStoreFacts.appStoreUrl,
  featureList: rewire.softwareApplication.featureList,
  offers: {
    "@type": "Offer",
    ...rewire.softwareApplication.offer
  }
};

const breastfeedingSoftwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: breastfeedingTracker.softwareApplication.name,
  ...(breastfeedingTracker.softwareApplication.alternateName
    ? { alternateName: breastfeedingTracker.softwareApplication.alternateName }
    : {}),
  applicationCategory: breastfeedingTracker.softwareApplication.applicationCategory,
  applicationSubCategory:
    breastfeedingTracker.softwareApplication.applicationSubCategory,
  operatingSystem: breastfeedingTracker.softwareApplication.operatingSystem,
  description: breastfeedingTracker.softwareApplication.description,
  url: absoluteRouteUrl(breastfeedingTracker.route),
  image: `${siteUrl}${apps.find((app) => app.slug === "breast-feeding-tracker")?.icon}`,
  downloadUrl: breastfeedingTracker.appStoreUrl,
  featureList: breastfeedingTracker.softwareApplication.featureList,
  offers: {
    "@type": "Offer",
    ...breastfeedingTracker.softwareApplication.offer
  }
};

const routes = [
  {
    path: pages.home.route,
    ...pages.home.seo,
    jsonLd: [organizationJsonLd, websiteJsonLd]
  },
  {
    path: pages.apps.route,
    ...pages.apps.seo,
    jsonLd: [
      organizationJsonLd,
      webPageJsonLd(pages.apps.route, pages.apps.seo)
    ]
  },
  {
    path: rewire.route,
    ...rewire.seo,
    jsonLd: [
      organizationJsonLd,
      rewireSoftwareJsonLd,
      faqPageJsonLd(rewire.faqs),
      breadcrumbJsonLd([
        { name: site.companyName, url: siteUrl },
        {
          name: apps.find((app) => app.slug === "rewire")?.name,
          url: absoluteRouteUrl(rewire.route)
        }
      ])
    ]
  },
  {
    path: pages["rewire-blog"].route,
    ...pages["rewire-blog"].seo,
    jsonLd: [
      organizationJsonLd,
      webPageJsonLd(pages["rewire-blog"].route, pages["rewire-blog"].seo),
      breadcrumbJsonLd([
        { name: site.companyName, url: siteUrl },
        {
          name: pages["rewire-blog"].breadcrumbs.rewire,
          url: absoluteRouteUrl(rewire.route)
        },
        {
          name: pages["rewire-blog"].breadcrumbs.blog,
          url: absoluteRouteUrl(pages["rewire-blog"].route)
        }
      ])
    ]
  },
  ...rewireArticles.map((post) => {
    const path = `/rewire/blog/${post.slug}`;
    return {
      path,
      title: post.metaTitle || `${post.title} | ${site.shared.rewireArticle.titleSuffix}`,
      description: post.description,
      ogImage: post.ogImage,
      ...(post.ogImageAlt ? { ogImageAlt: post.ogImageAlt } : {}),
      jsonLd: [
        organizationJsonLd,
        { ...blogPostingJsonLd(post, path),
          author: { "@type": "Organization", name: site.companyName, url: siteUrl },
          publisher: { "@type": "Organization", name: site.companyName, url: siteUrl },
          mainEntityOfPage: absoluteRouteUrl(path)
        },
        breadcrumbJsonLd([
          { name: site.companyName, url: siteUrl },
          {
            name: pages["rewire-blog"].breadcrumbs.rewire,
            url: absoluteRouteUrl(rewire.route)
          },
          {
            name: pages["rewire-blog"].breadcrumbs.blog,
            url: absoluteRouteUrl(pages["rewire-blog"].route)
          },
          { name: post.title, url: absoluteRouteUrl(path) }
        ])
      ]
    };
  }),
  {
    path: breastfeedingTracker.route,
    ...breastfeedingTracker.seo,
    jsonLd: [
      organizationJsonLd,
      breastfeedingSoftwareJsonLd,
      faqPageJsonLd(breastfeedingTracker.faqs),
      breadcrumbJsonLd([
        { name: site.companyName, url: siteUrl },
        {
          name: breastfeedingTracker.softwareApplication.applicationSubCategory,
          url: absoluteRouteUrl(breastfeedingTracker.route)
        }
      ])
    ]
  },
  {
    path: pages["breastfeeding-support"].route,
    ...pages["breastfeeding-support"].seo,
    jsonLd: [
      organizationJsonLd,
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: pages["breastfeeding-support"].collection.name,
        description: pages["breastfeeding-support"].collection.description,
        url: absoluteRouteUrl(pages["breastfeeding-support"].route),
        hasPart: breastfeedingGuides.map((guide) => ({
          "@type": "Article",
          headline: guide.title,
          url: absoluteRouteUrl(
            `${pages["breastfeeding-support"].route}/${guide.slug}`
          )
        }))
      },
      breadcrumbJsonLd([
        { name: site.companyName, url: siteUrl },
        {
          name: pages["breastfeeding-support"].breadcrumbs.tracker,
          url: absoluteRouteUrl(breastfeedingTracker.route)
        },
        {
          name: pages["breastfeeding-support"].breadcrumbs.support,
          url: absoluteRouteUrl(pages["breastfeeding-support"].route)
        }
      ])
    ]
  },
  {
    path: pages["milk-storage-calculator"].route,
    ...pages["milk-storage-calculator"].seo,
    jsonLd: [
      organizationJsonLd,
      {
        "@context": "https://schema.org", "@type": "WebApplication",
        name: pages["milk-storage-calculator"].labels.milkStorageCalculator,
        description: pages["milk-storage-calculator"].seo.description,
        url: absoluteRouteUrl(pages["milk-storage-calculator"].route),
        applicationCategory: "HealthApplication", operatingSystem: "Any",
        browserRequirements: "Requires JavaScript", isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
        isBasedOn: pages["milk-storage-calculator"].nhsUrl
      },
      faqPageJsonLd(pages["milk-storage-calculator"].faqs),
      breadcrumbJsonLd([
        { name: pages["milk-storage-calculator"].labels.aboutTheApp, url: absoluteRouteUrl(breastfeedingTracker.route) },
        { name: pages["milk-storage-calculator"].labels.milkStorageCalculator, url: absoluteRouteUrl(pages["milk-storage-calculator"].route) }
      ])
    ]
  },
  {
    path: pages["breastfeeding-timer"].route,
    ...pages["breastfeeding-timer"].seo,
    jsonLd: [
      organizationJsonLd,
      {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: pages["breastfeeding-timer"].webApplication.name,
        description: pages["breastfeeding-timer"].webApplication.description,
        url: absoluteRouteUrl(pages["breastfeeding-timer"].route),
        applicationCategory: "HealthApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        featureList: pages["breastfeeding-timer"].webApplication.featureList,
        offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
        publisher: { "@type": "Organization", name: site.companyName, url: siteUrl }
      },
      faqPageJsonLd(pages["breastfeeding-timer"].faqs),
      breadcrumbJsonLd([
        { name: site.companyName, url: siteUrl },
        {
          name: pages["breastfeeding-timer"].breadcrumbs.tracker,
          url: absoluteRouteUrl(breastfeedingTracker.route)
        },
        {
          name: pages["breastfeeding-timer"].breadcrumbs.timer,
          url: absoluteRouteUrl(pages["breastfeeding-timer"].route)
        }
      ])
    ]
  },
  ...breastfeedingGuides.map((guide) => {
    const path = `${pages["breastfeeding-support"].route}/${guide.slug}`;
    return {
      path,
      title: withKitBrand(guide.metaTitle || guide.title),
      description: guide.description,
      ogImage: guide.ogImage,
      ...(guide.ogImageAlt ? { ogImageAlt: guide.ogImageAlt } : {}),
      jsonLd: [
        organizationJsonLd,
        articleJsonLd(guide, path),
        ...(guide.faqItems.length ? [faqPageJsonLd(guide.faqItems)] : []),
        breadcrumbJsonLd([
          { name: site.companyName, url: siteUrl },
          {
            name: pages["breastfeeding-support"].breadcrumbs.tracker,
            url: absoluteRouteUrl(breastfeedingTracker.route)
          },
          {
            name: pages["breastfeeding-support"].breadcrumbs.support,
            url: absoluteRouteUrl(pages["breastfeeding-support"].route)
          },
          { name: guide.title, url: absoluteRouteUrl(path) }
        ])
      ]
    };
  }),
  {
    path: pages["breastfeeding-blog"].route,
    ...pages["breastfeeding-blog"].seo,
    jsonLd: [
      organizationJsonLd,
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: pages["breastfeeding-blog"].collection.name,
        description: pages["breastfeeding-blog"].collection.description,
        url: absoluteRouteUrl(pages["breastfeeding-blog"].route),
        hasPart: breastfeedingBlogPosts.map((post) => ({
          "@type": "BlogPosting",
          headline: post.title,
          url: absoluteRouteUrl(`${pages["breastfeeding-blog"].route}/${post.slug}`)
        }))
      },
      breadcrumbJsonLd([
        { name: site.companyName, url: siteUrl },
        {
          name: pages["breastfeeding-blog"].breadcrumbs.tracker,
          url: absoluteRouteUrl(breastfeedingTracker.route)
        },
        {
          name: pages["breastfeeding-blog"].breadcrumbs.blog,
          url: absoluteRouteUrl(pages["breastfeeding-blog"].route)
        }
      ])
    ]
  },
  ...breastfeedingBlogPosts.map((post) => {
    const path = `${pages["breastfeeding-blog"].route}/${post.slug}`;
    return {
      path,
      title: withKitBrand(post.metaTitle || post.title),
      description: post.description,
      ogImage: post.ogImage,
      ...(post.ogImageAlt ? { ogImageAlt: post.ogImageAlt } : {}),
      jsonLd: [
        organizationJsonLd,
        blogPostingJsonLd(post, path),
        ...(post.faqItems.length ? [faqPageJsonLd(post.faqItems)] : []),
        breadcrumbJsonLd([
          { name: site.companyName, url: siteUrl },
          {
            name: pages["breastfeeding-blog"].breadcrumbs.tracker,
            url: absoluteRouteUrl(breastfeedingTracker.route)
          },
          {
            name: pages["breastfeeding-blog"].breadcrumbs.blog,
            url: absoluteRouteUrl(pages["breastfeeding-blog"].route)
          },
          { name: post.title, url: absoluteRouteUrl(path) }
        ])
      ]
    };
  }),
  {
    path: pages["breastfeeding-blog-disclosure"].route,
    ...pages["breastfeeding-blog-disclosure"].seo,
    jsonLd: [
      organizationJsonLd,
      webPageJsonLd(
        pages["breastfeeding-blog-disclosure"].route,
        pages["breastfeeding-blog-disclosure"].seo
      ),
      breadcrumbJsonLd([
        { name: site.companyName, url: siteUrl },
        {
          name: pages["breastfeeding-blog-disclosure"].breadcrumbs.tracker,
          url: absoluteRouteUrl(breastfeedingTracker.route)
        },
        {
          name: pages["breastfeeding-blog-disclosure"].breadcrumbs.blog,
          url: absoluteRouteUrl(pages["breastfeeding-blog"].route)
        },
        {
          name: pages["breastfeeding-blog-disclosure"].breadcrumbs.disclosure,
          url: absoluteRouteUrl(pages["breastfeeding-blog-disclosure"].route)
        }
      ])
    ]
  },
  {
    path: pages.about.route,
    ...pages.about.seo,
    jsonLd: [
      organizationJsonLd,
      webPageJsonLd(pages.about.route, pages.about.seo)
    ]
  },
  {
    path: pages["ai-workshops"].route,
    ...pages["ai-workshops"].seo,
    jsonLd: [
      organizationJsonLd,
      webPageJsonLd(pages["ai-workshops"].route, pages["ai-workshops"].seo)
    ]
  },
  {
    path: pages["ai-playbook-sent"].route,
    ...pages["ai-playbook-sent"].seo,
    jsonLd: [
      organizationJsonLd,
      webPageJsonLd(pages["ai-playbook-sent"].route, pages["ai-playbook-sent"].seo)
    ]
  },
  ...apps
    .filter((app) => !["breast-feeding-tracker", "rewire", "compact"].includes(app.slug))
    .map((app) => {
      const path = app.slug === "compact" ? "/compact" : `/apps/${app.slug}`;
      const application = app.releaseStatus === "coming-soon" ? webPageJsonLd(path, app.seo) : softwareApplicationJsonLd(app, path);
      return {
        path,
        ...app.seo,
        jsonLd: app.faqs?.length
          ? [
              organizationJsonLd,
              application,
              faqPageJsonLd(app.faqs),
              breadcrumbJsonLd([
                { name: site.companyName, url: siteUrl },
                {
                  name:
                    site.navigation.items.find((item) => item.path === "/apps")?.label ||
                    site.footer.appsHeading,
                  url: absoluteRouteUrl(pages.apps.route)
                },
                { name: app.name, url: absoluteRouteUrl(path) }
              ])
            ]
          : application
      };
    }),
  ...compactRoutes(),
  ...smartyColourRoutes,
  ...privacyPolicies.map((policy) => {
    const path = `/privacy/${policy.slug}`;
    return {
      path,
      ...policy.seo,
      ...(policy.slug === "surge-tracker"
        ? {
            jsonLd: [
              organizationJsonLd,
              breadcrumbJsonLd([
                { name: site.companyName, url: siteUrl },
                {
                  name: site.shared.privacyPolicy.breadcrumbLabel,
                  url: absoluteRouteUrl(path)
                },
                { name: policy.appName, url: absoluteRouteUrl(path) }
              ])
            ]
          }
        : {})
    };
  }),
  ...standardPages.map((page) => {
    const path = `/${page.slug}`;
    const faqs = page.sections
      .filter((section) => section.type === "faq")
      .flatMap((section) => section.items);
    return {
      path,
      ...page.seo,
      jsonLd: [
        organizationJsonLd,
        webPageJsonLd(path, page.seo),
        ...(faqs.length ? [faqPageJsonLd(faqs)] : []),
        breadcrumbJsonLd([
          { name: site.companyName, url: siteUrl },
          { name: page.title, url: absoluteRouteUrl(path) }
        ])
      ]
    };
  })
];

// English /compact plus any Compact Mirror locale whose release gates are all open.
function compactRoutes() {
  const app = apps.find((candidate) => candidate.slug === "compact");
  if (!app) return [];
  const english = {
    prefix: "/compact", languageTag: "en-GB", appStoreCountry: "", appStoreName: app.appStoreName,
    currency: "USD", content: compactLanding, seo: app.seo
  };
  return [english, ...compactLocales.filter((locale) => locale.enabled)].map((locale) => {
    const seo = locale.seo || { ...locale.content.seo, ogImage: app.seo.ogImage };
    return {
      path: locale.prefix,
      title: seo.title,
      description: seo.description,
      ogImage: seo.ogImage,
      ogImageAlt: seo.ogImageAlt,
      jsonLd: [
        organizationJsonLd,
        ...compactJsonLd({
          app,
          content: locale.content,
          seo,
          path: locale.prefix,
          siteUrl,
          appStoreUrl: compactAppStoreUrl(app.appStoreUrl, locale.appStoreCountry || undefined),
          appStoreName: locale.appStoreName,
          inLanguage: locale.languageTag,
          currency: locale.currency
        })
      ]
    };
  });
}

export const openCompactLocaleRoutes = compactLocales.filter((locale) => locale.enabled).length;

const seenPaths = new Set();
for (const route of routes) {
  if (seenPaths.has(route.path)) {
    throw new Error(`Duplicate generated public route "${route.path}".`);
  }
  seenPaths.add(route.path);
}

export const publicRoutes = routes;
export const notFoundRoute = {
  path: pages["not-found"].route,
  ...pages["not-found"].seo
};

const legacyPrivacyRedirects = [
  ["rewirePrivacyPolicy.html", "/privacy/rewire"],
  ["wrenPrivacyPolicy.html", "/privacy/wren"],
  ["smartyColoursPrivacyPolicy.html", "/privacy/smarty-colours"],
  ["chatWithSantaPrivacyPolicy.html", "/privacy/chat-with-santa"],
  ["breastFeedingTrackerPrivacyPolicy.html", "/privacy/breast-feeding-tracker"]
];

export const legacyRedirects = [
  ["/www.scruffyhipster.com", "/"],
  ["/apps/rewire", "/rewire"],
  ["/apps/breast-feeding-tracker", "/breastfeeding-tracker"],
  ["/breastfeeding-tracker/guides", "/breastfeeding-tracker/support"],
  ...[
    "breastfeeding-timer-iphone",
    "breastfeeding-tracker-apple-watch",
    "edit-missed-feeding-logs",
    "export-breastfeeding-log-pdf",
    "private-breastfeeding-tracker",
    "track-left-and-right-side"
  ].map((slug) => [
    `/breastfeeding-tracker/guides/${slug}`,
    `/breastfeeding-tracker/support/${slug}`
  ]),
  ...[
    "best-breastfeeding-apps",
    "breastfeeding-didnt-go-to-plan",
    "moving-from-breastfeeding-to-combi-feeding"
  ].map((slug) => [
    `/breastfeeding-tracker/guides/${slug}`,
    `/breastfeeding-tracker/blog/${slug}`
  ]),
  ["/pages/portfolio/rewire.html", "/rewire"],
  ["/pages/portfolio/wren.html", "/apps/wren"],
  ["/pages/portfolio/smartycolours.html", "/apps/smarty-colours"],
  ["/pages/portfolio/groGuardian.html", "/apps/gro-guardian"],
  ["/pages/portfolio/chatWithSanta.html", "/apps/chat-with-santa"],
  ["/pages/portfolio/breastFeedingTracker.html", "/breastfeeding-tracker"],
  ["/pages/privacyPolicies/rewirePrivacyPolicy.html", "/privacy/rewire"],
  ["/pages/privacyPolicies/wrenPrivacyPolicy.html", "/privacy/wren"],
  ["/pages/privacyPolicies/smartyColoursPrivacyPolicy.html", "/privacy/smarty-colours"],
  ["/pages/privacyPolicies/chatWithSantaPrivacyPolicy.html", "/privacy/chat-with-santa"],
  [
    "/pages/privacyPolicies/breastFeedingTrackerPrivacyPolicy.html",
    "/privacy/breast-feeding-tracker"
  ],
  ...legacyPrivacyRedirects.map(([file, to]) => [`/pages/privacypolicy/${file}`, to]),
  ...legacyPrivacyRedirects.map(([file, to]) => [`/pages/privacyPolicy/${file}`, to]),
  ...legacyPrivacyRedirects.map(([file, to]) => [`/pages/privacypolicies/${file}`, to])
];

function readGeneratedJson(fileName) {
  const path = join(rootDir, "src", "generated", fileName);
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    throw new Error(
      `Could not read generated content ${path}. Run npm run generate:content first.`,
      { cause: error }
    );
  }
}
