import { Link } from "react-router-dom";
import { siteConfig } from "../../content/site";
import { Arrow } from "./StudioHeader";

type Contact = {
  eyebrow: string;
  heading: string;
  body: string;
  emailSubject: string;
  buttonPrefix: string;
  secondaryCta: { label: string; url: string };
};

export function StudioContact({ contact }: { contact: Contact }) {
  const href = `mailto:${siteConfig.helloEmail}?subject=${encodeURIComponent(contact.emailSubject)}`;
  return (
    <section id="contact" className="home-section home-contact">
      <div className="container home-contact-inner">
        <p className="eyebrow">{contact.eyebrow}</p>
        <h2>{contact.heading}</h2>
        <p>{contact.body}</p>
        <div className="studio-actions">
          <a className="studio-button" href={href}>
            {contact.buttonPrefix} {siteConfig.helloEmail}<Arrow />
          </a>
          <Link className="studio-link" to={contact.secondaryCta.url}>
            {contact.secondaryCta.label}<Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}
