import { siteConfig } from "../content/site";
import type { PlaybookSignup } from "../features/playbook/PlaybookSignup";
import { createKitPlaybookSignup } from "../features/playbook/kitPlaybookSignup";

// The composition root: the one place that picks concrete services. Both the
// browser entry and the prerender entry build their services here.
export type AppServices = {
  // Null until a Kit form ID is set in content/cms/site.json; the playbook
  // form stays hidden while it is.
  playbookSignup: PlaybookSignup | null;
};

export function createAppServices(): AppServices {
  const kitFormId = siteConfig.newsletter.kitPlaybookFormId.trim();
  return {
    playbookSignup: kitFormId ? createKitPlaybookSignup(kitFormId) : null
  };
}
