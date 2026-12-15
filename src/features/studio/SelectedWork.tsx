import { Link } from "react-router-dom";
import { appsBySlug } from "../../content/apps";
import { homePageContent } from "../../content/pages";
import { appRoutePath } from "../../content/routes";
import { Arrow } from "./StudioHeader";

const work = homePageContent.ship.proof;
const previews: Record<string, string> = {
  "breast-feeding-tracker": "/assets/breastfeeding-editorial/home-light-660.webp",
  "smarty-colours": "/smarty-colours/app-view-colouring.webp",
  compact: "/assets/compact/portrait.webp"
};

export function SelectedWork() {
  return (
    <section id="work" className="container studio-section">
      <div className="work-title">
        <div>
          <p className="eyebrow">{work.eyebrow}</p>
          <h2>{work.heading}</h2>
          <p>{work.body}</p>
        </div>
        <Link className="studio-link" to={work.linkUrl}>{work.linkLabel}<Arrow /></Link>
      </div>
      <div className="work-grid">
        {work.projects.map(({ slug, title, body }) => {
          const app = appsBySlug.get(slug);
          if (!app) return null;
          const preview = previews[slug];
          return (
            <Link className="work-project" key={slug} to={appRoutePath(app)}>
              <div className={`work-art work-${slug}`}>
                <img className={preview ? "work-screen" : "work-icon"} loading="lazy"
                  src={preview ?? app.icon} alt="" />
              </div>
              <h3>{title}<Arrow /></h3>
              <p>{body}</p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
