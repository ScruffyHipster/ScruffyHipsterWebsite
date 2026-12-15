import { Link } from "react-router-dom";
import { aiWorkshopsPageContent, homePageContent } from "../content/pages";
import { StudioContact } from "../features/studio/StudioContact";
import { KeepCase } from "../components/KeepCase";
import { StudioIntro } from "../features/studio/StudioIntro";
import { Arrow } from "../features/studio/StudioHeader";
import { ServiceList } from "../features/studio/ServiceList";
import { Reveal } from "../components/Reveal";
import { Seo } from "../components/Seo";
import { SectionHead } from "../components/ServiceBlocks";
import { PlaybookSection } from "../features/playbook/PlaybookSection";
import type { PlaybookSignup } from "../features/playbook/PlaybookSignup";
import { organizationJsonLd, websiteJsonLd } from "../seo/jsonld";

const content = aiWorkshopsPageContent;
const stepNumber = (index: number) => String(index + 1).padStart(2, "0");

export function AiWorkshopsPage({ playbookSignup }: { playbookSignup: PlaybookSignup | null }) {
  return (
    <>
      <Seo
        path={content.route}
        meta={content.seo}
        jsonLd={[organizationJsonLd(), websiteJsonLd()]}
      />

      <StudioIntro content={content.hero} scene="workshop">
        <a className="studio-button" href={content.hero.cta.url}>{content.hero.cta.label}<Arrow /></a>
        <a className="studio-button studio-outline" href={content.hero.secondaryCta.url}>
          {content.hero.secondaryCta.label}<Arrow down />
        </a>
      </StudioIntro>
      <ul className="container studio-highlights">
        {content.hero.proofPoints.map((point) => <li key={point}>{point}</li>)}
      </ul>

      <section id="workshops" className="home-section">
        <div className="container studio-split">
          <div>
            <SectionHead {...content.workshops} />
            <Link className="studio-link business-link" to={homePageContent.smallBusiness.link.url}>
              {homePageContent.smallBusiness.link.label}<Arrow />
            </Link>
          </div>
          <ServiceList items={content.workshops.items} showFirst />
        </div>
      </section>

      <section id="guide" className="home-section home-ship">
        <div className="container">
          <SectionHead {...content.guide} />
          <ol className="home-pipeline">
            {content.guide.steps.map((step, index) => (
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
        </div>
      </section>

      {playbookSignup ? (
        <PlaybookSection content={content.playbook} signup={playbookSignup} />
      ) : null}

      <section id="how" className="home-section">
        <div className="container">
          <SectionHead {...content.how} />
          <div className="home-stuck-grid">
            {content.how.items.map((item, index) => (
              <Reveal className="home-stuck-card" delayMs={index * 60} key={item.heading}>
                <p className="home-number">{stepNumber(index)}</p>
                <h3>
                  <KeepCase text={item.heading} />
                </h3>
                <p>
                  <KeepCase text={item.body} />
                </p>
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
        <div className="container home-faq-grid">
          <SectionHead eyebrow={content.faq.eyebrow} heading={content.faq.heading} />
          <div className="studio-list studio-faq">
            {content.faq.items.map((item) => (
              <details key={item.question}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <StudioContact contact={content.contact} />
    </>
  );
}
