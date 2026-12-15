import { apps } from "../content/apps";
import { AppCard } from "../features/studio/AppCard";
import { Seo } from "../components/Seo";
import { StudioTitle } from "../features/studio/StudioIntro";
import { organizationJsonLd, websiteJsonLd } from "../seo/jsonld";
import { appsPageContent as content } from "../content/pages";

export function AppsPage() {
  return (
    <>
      <Seo path={content.route} meta={content.seo} jsonLd={[organizationJsonLd(), websiteJsonLd()]} />
      <div className="container studio-catalogue">
        <header className="catalogue-heading">
          <div>
            <p className="studio-role">{content.hero.eyebrow}</p>
            <StudioTitle text={content.hero.heading} />
          </div>
          <p className="studio-lead">{content.hero.body}</p>
        </header>
        {content.groups.map((group) => (
          <section className="catalogue-group" key={group.label}>
            <h2 className="eyebrow">{group.label}</h2>
            <div className="work-grid">
              {group.appIds.map((id) => {
                const app = apps.find((candidate) => candidate.id === id);
                return app ? <AppCard key={id} app={app} /> : null;
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
