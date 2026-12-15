import { Link } from "react-router-dom";
import { siteConfig } from "../content/site";
import { aiWorkshopsPageContent, homePageContent } from "../content/pages";
import { StudioContact } from "../features/studio/StudioContact";
import { KeepCase } from "../components/KeepCase";
import { StudioArt } from "../features/studio/StudioArt";
import { StudioTitle } from "../features/studio/StudioIntro";
import { Arrow } from "../features/studio/StudioHeader";
import { ServiceList } from "../features/studio/ServiceList";
import { SelectedWork } from "../features/studio/SelectedWork";
import { Reveal } from "../components/Reveal";
import { Seo } from "../components/Seo";
import { IncludesList, SectionHead } from "../components/ServiceBlocks";
import { organizationJsonLd, websiteJsonLd } from "../seo/jsonld";

const content = homePageContent;
const { hero, smallBusiness } = content;
const businessSession = aiWorkshopsPageContent.workshops.items.find((item) => item.showForSmallBusiness);
const stepNumber = (index: number) => String(index + 1).padStart(2, "0");

export function HomePage() {
  return (
    <>
      <Seo
        path={content.route}
        meta={content.seo}
        jsonLd={[organizationJsonLd(), websiteJsonLd()]}
      />

      <section className="container studio-hero">
        <div className="studio-intro">
          <p className="studio-role">{hero.eyebrow}</p>
          <StudioTitle text={hero.heading} />
          {hero.paragraphs.map((paragraph) => <p className="studio-lead" key={paragraph}>{paragraph}</p>)}
          <div className="studio-actions">
            <a className="studio-button" href={hero.cta.url}>{hero.cta.label}<Arrow down /></a>
            <a className="studio-button studio-outline" href={hero.secondaryCta.url}>
              {hero.secondaryCta.label}<Arrow down />
            </a>
          </div>
        </div>
        <StudioArt />
      </section>

      <SelectedWork />

      <section id="small-business" className="home-section">
        <div className="container studio-split">
          <div>
            <SectionHead {...smallBusiness} />
            <a className="studio-button" href={`mailto:${siteConfig.helloEmail}?subject=${encodeURIComponent(smallBusiness.emailSubject)}`}>
              {smallBusiness.cta}<Arrow />
            </a>
            {businessSession && (
              <Link className="business-session" to={`${smallBusiness.link.url}#power-hour`}>
                <h3>{smallBusiness.sessionIntro}</h3>
                <p>{smallBusiness.sessionBody}</p>
                <strong>{businessSession.heading} <span>{businessSession.price}</span><Arrow /></strong>
              </Link>
            )}
          </div>
          <div className="business-examples">
            {smallBusiness.examples.map((example) => (
              <article key={example.heading}>
                <h3>{example.heading}</h3>
                <p>{example.body}</p>
              </article>
            ))}
            <Link className="studio-link business-link" to={smallBusiness.link.url}>
              {smallBusiness.link.label}<Arrow />
            </Link>
          </div>
        </div>
      </section>

      <section id="services" className="home-section">
        <div className="container studio-split">
          <div>
            <SectionHead {...content.services} />
            <a className="studio-link" href="#ship">{content.services.processLabel}<Arrow down /></a>
          </div>
          <ServiceList items={content.services.items} showFirst />
        </div>
      </section>

      <section id="ship" className="home-section home-ship">
        <div className="container">
          <SectionHead {...content.ship} />
          <ol className="home-pipeline">
            {content.ship.steps.map((step, index) => (
              <li key={step.heading}>
                <Reveal delayMs={index * 80}>
                  <p className="home-number">{stepNumber(index)}</p>
                  <h3>
                    <KeepCase text={step.heading} />
                  </h3>
                  <p>
                    <KeepCase text={step.body} />
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>
          <p className="home-loop">
            <KeepCase text={content.ship.loopLabel} />
          </p>
        </div>
      </section>

      <section id="ai" className="home-section">
        <div className="container studio-split">
          <div>
            <SectionHead {...content.ai} />
            <Link className="studio-link" to={content.ai.link.url}>
              {content.ai.link.label}<Arrow />
            </Link>
          </div>
          <ServiceList items={content.ai.items} />
        </div>
      </section>

      <section id="care" className="home-section">
        <div className="container">
          <SectionHead {...content.care} />
          <div className="home-plan-grid">
            {content.care.plans.map((plan, index) => (
              <Reveal
                className={plan.badge ? "home-card home-plan home-plan-featured" : "home-card home-plan"}
                delayMs={index * 60}
                key={plan.heading}
              >
                {plan.badge ? <p className="home-badge">{plan.badge}</p> : null}
                <h3>{plan.heading}</h3>
                <p className="home-price">
                  {plan.price}
                  <span>{plan.period}</span>
                </p>
                <p className="home-card-body">
                  <KeepCase text={plan.body} />
                </p>
                <IncludesList items={plan.includes} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="who" className="home-section">
        <div className="container home-who-grid">
          <Reveal className="home-section-head">
            <p className="eyebrow">{content.who.eyebrow}</p>
            <h2>
              <KeepCase text={content.who.heading} />
            </h2>
            {content.who.paragraphs.map((paragraph) => (
              <p key={paragraph}>
                <KeepCase text={paragraph} />
              </p>
            ))}
          </Reveal>
          <Reveal delayMs={100}>
            <dl className="home-facts">
              {content.who.facts.map((fact) => (
                <div key={fact.label}>
                  <dt>
                    <KeepCase text={fact.label} />
                  </dt>
                  <dd>
                    <KeepCase text={fact.body} />
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <section id="faq" className="home-section">
        <div className="container studio-questions">
          <div>
            <SectionHead {...content.stuck} />
            <div className="studio-list">
              {content.stuck.items.map((item) => (
                <details key={item.heading}>
                  <summary>{item.heading}</summary>
                  <p>{item.body}</p>
                </details>
              ))}
            </div>
          </div>
          <div>
            <SectionHead eyebrow={content.faq.eyebrow} heading={content.faq.heading} />
            <div className="studio-list">
              {content.faq.items.map((item) => (
                <details key={item.question}>
                  <summary>{item.question}</summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <StudioContact contact={content.contact} />
    </>
  );
}
