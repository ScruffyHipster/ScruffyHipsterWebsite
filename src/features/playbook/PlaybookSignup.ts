// Where the playbook sign-up form posts. The site owns this shape; the email
// list provider behind it is chosen in src/app/services.ts.
export type SignupFormTarget = {
  action: string;
  emailFieldName: string;
};

export interface PlaybookSignup {
  formTarget(): SignupFormTarget;
}
