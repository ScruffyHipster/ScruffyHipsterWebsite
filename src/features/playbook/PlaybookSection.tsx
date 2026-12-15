import { Link } from "react-router-dom";
import { KeepCase } from "../../components/KeepCase";
import { Reveal } from "../../components/Reveal";
import { IncludesList } from "../../components/ServiceBlocks";
import type { PlaybookSignup } from "./PlaybookSignup";
import "./Playbook.css";

export type PlaybookSectionContent = {
  eyebrow: string;
  heading: string;
  body: string;
  contentsLabel: string;
  contents: string[];
  form: {
    emailLabel: string;
    emailPlaceholder: string;
    button: string;
    note: string;
    privacyLink: { label: string; url: string };
  };
};

// A plain HTML form, so it works before any script loads. The provider
// redirects to the playbook-sent page after a successful sign-up.
export function PlaybookSection({
  content,
  signup
}: {
  content: PlaybookSectionContent;
  signup: PlaybookSignup;
}) {
  const target = signup.formTarget();

  return (
    <section id="playbook" className="home-section">
      <div className="container home-who-grid">
        <Reveal className="home-section-head">
          <p className="eyebrow">
            <KeepCase text={content.eyebrow} />
          </p>
          <h2>
            <KeepCase text={content.heading} />
          </h2>
          <p>
            <KeepCase text={content.body} />
          </p>
        </Reveal>
        <Reveal className="home-card playbook-card" delayMs={100}>
          <p className="trust-label">
            <KeepCase text={content.contentsLabel} />
          </p>
          <IncludesList items={content.contents} />
          <form className="playbook-form" action={target.action} method="post">
            <label htmlFor="playbook-email">
              <KeepCase text={content.form.emailLabel} />
            </label>
            <div className="playbook-form-row">
              <input
                id="playbook-email"
                type="email"
                name={target.emailFieldName}
                placeholder={content.form.emailPlaceholder}
                autoComplete="email"
                required
              />
              <button className="studio-button" type="submit">
                <span>
                  <KeepCase text={content.form.button} />
                </span>
              </button>
            </div>
            <p className="playbook-note">
              <KeepCase text={content.form.note} />{" "}
              <Link to={content.form.privacyLink.url}>
                <KeepCase text={content.form.privacyLink.label} />
              </Link>
            </p>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
