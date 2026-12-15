import { StudioMark } from "../../components/StudioMark";
import { useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { homePageContent as content } from "../../content/pages";
import { siteConfig } from "../../content/site";

export function Arrow({ down = false }: { down?: boolean }) {
  return (
    <svg className="studio-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={down ? "M12 3v17m-7-7 7 7 7-7" : "M5 19 19 5M5 5h14v14"}
        stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function StudioBrand({ onClick }: { onClick?: () => void }) {
  return (
    <Link className="studio-brand" to="/" onClick={onClick}>
      <StudioMark />{siteConfig.branding.name}
    </Link>
  );
}

export function StudioHeader() {
  const { pathname } = useLocation();
  const page = pathname.replace(/\/$/, "");
  const contactPath = page === "/ai" || page === "/about" ? `${page}/#contact` : "/#contact";
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = content.navigation;
  return (
    <header className="site-header studio-header" onKeyDown={(event) => {
      if (open && event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <div className="container">
        <StudioBrand onClick={() => setOpen(false)} />
        <button className="studio-menu" type="button" aria-label={nav.menu} aria-controls="studio-nav"
          ref={toggle} aria-expanded={open} onClick={() => setOpen(!open)}>
          <span /><span />
        </button>
        <nav id="studio-nav" aria-label={siteConfig.navigation.ariaLabel} onClick={() => setOpen(false)}>
          <Link to="/#work">{nav.work}</Link>
          <Link to="/#services">{nav.services}</Link>
          <NavLink to="/apps/">{siteConfig.footer.appsHeading}</NavLink>
          <NavLink to={content.ai.link.url}>{nav.ai}</NavLink>
          <NavLink to="/about/">{nav.about}</NavLink>
        </nav>
        <Link className="studio-button studio-talk" to={contactPath} onClick={() => setOpen(false)}>
          {nav.contact}<Arrow />
        </Link>
      </div>
    </header>
  );
}
