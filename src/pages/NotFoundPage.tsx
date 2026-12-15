import { Link } from "react-router-dom";
import { Seo } from "../components/Seo";
import { notFoundPageContent as content } from "../content/pages";
import { Arrow } from "../features/studio/StudioHeader";
import { StudioIntro } from "../features/studio/StudioIntro";

export function NotFoundPage() {
  return (
    <>
      <Seo path={content.route} meta={content.seo} />
      <StudioIntro content={{ ...content, paragraphs: [content.body] }} scene="lost">
        <Link className="studio-button" to={content.primaryCta.url}>
          {content.primaryCta.label}<Arrow />
        </Link>
        <Link className="studio-button studio-outline" to={content.secondaryCta.url}>
          {content.secondaryCta.label}
        </Link>
      </StudioIntro>
    </>
  );
}
