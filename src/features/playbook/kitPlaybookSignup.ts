import type { PlaybookSignup } from "./PlaybookSignup";

// Kit (kit.com) adapter. A plain HTML post to a Kit form's subscriptions URL
// adds the address to that form; Kit then sends the incentive email and
// redirects to the page set in the form's settings.
export function createKitPlaybookSignup(formId: string): PlaybookSignup {
  const action = `https://app.kit.com/forms/${encodeURIComponent(formId)}/subscriptions`;
  return {
    formTarget: () => ({ action, emailFieldName: "email_address" })
  };
}
