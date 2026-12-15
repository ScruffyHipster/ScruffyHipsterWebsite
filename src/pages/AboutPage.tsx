import { Link } from "react-router-dom";
import { Seo } from "../components/Seo";
import { Arrow } from "../features/studio/StudioHeader";
import { StudioIntro } from "../features/studio/StudioIntro";
import { organizationJsonLd, websiteJsonLd } from "../seo/jsonld";
import { aboutPageContent as content, homePageContent } from "../content/pages";
import { siteConfig } from "../content/site";

export function AboutPage() {
  const { intro, principles, contact } = content;
  return (
    <>
      <Seo path={content.route} meta={content.seo} jsonLd={[organizationJsonLd(), websiteJsonLd()]} />

      <StudioIntro content={intro} scene="about">
        <a className="studio-button" href="#contact">{homePageContent.navigation.contact}<Arrow /></a>
        <Link className="studio-button studio-outline" to="/apps/">{homePageContent.ship.proof.linkLabel}<Arrow /></Link>
      </StudioIntro>
      <ul className="container studio-highlights">
        {intro.features.map((feature) => <li key={feature}>{feature}</li>)}
      </ul>

      <section className="home-section home-ship">
        <div className="container studio-principles">
          {principles.map((principle) => (
            <article className="home-section-head" key={principle.eyebrow}>
              <p className="eyebrow">{principle.eyebrow}</p>
              <h2>{principle.heading}</h2>
              <p>{principle.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="contact" className="home-section home-contact">
        <div className="container studio-split">
          <div className="home-section-head">
            <p className="eyebrow">{contact.eyebrow}</p>
            <h2>{contact.heading}</h2>
            <p>{contact.body}</p>
            <a className="studio-link" href={`mailto:${siteConfig.helloEmail}`}>{siteConfig.helloEmail}<Arrow /></a>
          </div>
          <form className="contact-form" action={`mailto:${siteConfig.helloEmail}`} method="post" encType="text/plain">
            <label>
              <span>{contact.nameLabel}</span>
              <input name="name" type="text" autoComplete="name" required />
            </label>
            <label>
              <span>{contact.emailLabel}</span>
              <input name="email" type="email" autoComplete="email" required />
            </label>
            <label>
              <span>{contact.messageLabel}</span>
              <textarea name="message" rows={5} required />
            </label>
            <button className="studio-button" type="submit">{contact.buttonLabel}<Arrow /></button>
          </form>
        </div>
      </section>
    </>
  );
}
