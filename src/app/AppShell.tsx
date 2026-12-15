import { Link, Outlet, useLocation } from "react-router-dom";
import { apps } from "../content/apps";
import { privacyPolicies } from "../content/privacyPolicies";
import { siteConfig } from "../content/site";
import { RouteAnalytics } from "../analytics/RouteAnalytics";
import { isSmartyColoursPath } from "../analytics/telemetrydeck";
import { isCompactPath } from "../content/compactLocales";
import { ScrollToTop } from "./ScrollToTop";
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
import { StudioBrand, StudioHeader } from "../features/studio/StudioHeader";
import "../pages/HomePage.css";
import "../features/studio/Studio.css";
import "../features/studio/StudioPages.css";
import "../features/studio/ProductSites.css";

export function AppShell() {
  const location = useLocation();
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
    <div className="site-shell studio">
      <RouteAnalytics />
      <ScrollToTop />
      <StudioHeader />
      <main>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <StudioBrand />
            <p className="footer-copy">{siteConfig.footer.studioDescription}</p>
          </div>
          <div>
            <p className="footer-heading"><Link to="/apps/">{siteConfig.footer.appsHeading}</Link></p>
            <ul className="footer-list">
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
    </div>
  );
}
