import { Link } from "react-router-dom";
import { playbookSentPageContent as content } from "../../content/pages";
import { siteConfig } from "../../content/site";
import { Seo } from "../../components/Seo";
import { organizationJsonLd, websiteJsonLd } from "../../seo/jsonld";
import { Arrow } from "../studio/StudioHeader";
import { StudioIntro } from "../studio/StudioIntro";

const offerHref = `mailto:${siteConfig.helloEmail}?subject=${encodeURIComponent(content.offer.emailSubject)}`;

export function PlaybookSentPage() {
  return (
    <>
      <Seo path={content.route} meta={content.seo} jsonLd={[organizationJsonLd(), websiteJsonLd()]} />
      <StudioIntro content={content} scene="mail">
        <a className="studio-button" href={offerHref}>{content.offer.label}<Arrow /></a>
        <Link className="studio-button studio-outline" to={content.secondaryCta.url}>
          {content.secondaryCta.label}
        </Link>
      </StudioIntro>
    </>
  );
}
