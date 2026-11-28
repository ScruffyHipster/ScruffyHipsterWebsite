import { Link, Outlet, useLocation } from "react-router-dom";
import { apps } from "../content/apps";
import { privacyPolicies } from "../content/privacyPolicies";
import { siteConfig } from "../content/site";
import { RouteAnalytics } from "../analytics/RouteAnalytics";
import { isSmartyColoursPath } from "../analytics/telemetrydeck";
import { ScrollToTop } from "./ScrollToTop";
import { isCompactPath } from "../content/compactLocales";
import {
  appRoutePath,
  BREASTFEEDING_TIMER_PATH,
  MILK_STORAGE_CALCULATOR_PATH,
  BREASTFEEDING_TRACKER_BLOG_BASE_PATH,
  BREASTFEEDING_TRACKER_BLOG_DISCLOSURE_PATH,
  BREASTFEEDING_TRACKER_SUPPORT_BASE_PATH,
  privacyRoutePath
} from "../content/routes";
import { canonicalPath } from "../seo/canonical";
import { BreastfeedingTrackerLayout } from "../components/BreastfeedingTrackerLayout";
import { isBreastfeedingTrackerRoute } from "../content/trackerLocales";

import { RewireLayout } from "../components/RewireLayout";

export function AppShell() {
  const location = useLocation();
  const showFooter = location.pathname !== "/";
  const isTrackerRoute =
    isBreastfeedingTrackerRoute(location.pathname) ||
    location.pathname.replace(/\/+$/, "") === "/privacy/breast-feeding-tracker";

  // The children's site owns its navigation and does not inherit studio analytics.
  if (isSmartyColoursPath(location.pathname)) {
    return <div className="site-shell sc-site-shell"><ScrollToTop /><Outlet /></div>;
  }

  if (isCompactPath(location.pathname) || location.pathname.replace(/\/+$/, "") === "/apps/chat-with-santa") {
    return <div className="site-shell"><RouteAnalytics /><ScrollToTop /><Outlet /></div>;
  }

  // The online timer opens straight onto the tool, with no app banner or download button before it.
  if ([BREASTFEEDING_TIMER_PATH, MILK_STORAGE_CALCULATOR_PATH].includes(location.pathname.replace(/\/+$/, ""))) {
    return <div className="site-shell bfw-shell"><RouteAnalytics /><ScrollToTop /><Outlet /></div>;
  }

  if (/^\/rewire(?:\/|$)/.test(location.pathname)) {
    return <div className="site-shell"><RouteAnalytics /><ScrollToTop /><RewireLayout><Outlet /></RewireLayout></div>;
  }

  if (isTrackerRoute) {
    return (
      <div className="site-shell">
        <RouteAnalytics />
        <ScrollToTop />
        <BreastfeedingTrackerLayout>
          <Outlet />
        </BreastfeedingTrackerLayout>
      </div>
    );
  }

  return (
    <div className="site-shell">
      <RouteAnalytics />
      <ScrollToTop />
      <div className="bg-orb bg-orb-a" aria-hidden="true" />
      <div className="bg-orb bg-orb-b" aria-hidden="true" />
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" to="/">
            <img className="brand-mark" src={siteConfig.branding.logo} alt="" aria-hidden="true" />
            <span>{siteConfig.branding.name}</span>
          </Link>
          <nav className="pill-nav" aria-label={siteConfig.navigation.ariaLabel}>
            {siteConfig.navigation.items.map((item) => (
              <Link key={item.path} to={canonicalPath(item.path)}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      {showFooter ? (
        <footer className="site-footer">
          <div className="container footer-grid">
            <div>
              <p className="footer-heading">{siteConfig.footer.studioHeading}</p>
              <p className="footer-copy">{siteConfig.footer.studioDescription}</p>
            </div>
            <div>
              <p className="footer-heading">{siteConfig.footer.appsHeading}</p>
              <ul className="footer-list">
                <li>
                  <Link to={canonicalPath("/rewire")}>{siteConfig.footer.showcaseLabel}</Link>
                </li>
                {apps.map((app) => (
                  <li key={app.id}>
                    <Link to={appRoutePath(app)}>{app.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="footer-heading">{siteConfig.footer.resourcesHeading}</p>
              <ul className="footer-list">
                <li>
                  <Link to={canonicalPath(BREASTFEEDING_TRACKER_BLOG_BASE_PATH)}>
                    {siteConfig.footer.breastfeedingBlogLabel}
                  </Link>
                </li>
                <li>
                  <Link to={canonicalPath(BREASTFEEDING_TRACKER_SUPPORT_BASE_PATH)}>
                    {siteConfig.footer.breastfeedingSupportLabel}
                  </Link>
                </li>
                <li>
                  <Link to={canonicalPath(BREASTFEEDING_TIMER_PATH)}>
                    {siteConfig.footer.breastfeedingTimerLabel}
                  </Link>
                </li>
                <li>
                  <Link to={canonicalPath(MILK_STORAGE_CALCULATOR_PATH)}>
                    {siteConfig.footer.milkStorageCalculatorLabel}
                  </Link>
                </li>
                <li>
                  <Link to={canonicalPath(BREASTFEEDING_TRACKER_BLOG_DISCLOSURE_PATH)}>
                    {siteConfig.footer.editorialDisclosureLabel}
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="footer-heading">{siteConfig.footer.privacyHeading}</p>
              <ul className="footer-list">
                {privacyPolicies.map((policy) => (
                  <li key={policy.slug}>
                    <Link to={privacyRoutePath(policy)}>{policy.appName}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </footer>
      ) : null}
    </div>
  );
}
