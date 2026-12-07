export type LinkedInConstraintGroup = "publishing" | "profile" | "messaging" | "company";

export type LinkedInConstraintId =
  | "post"
  | "comment"
  | "poll_question"
  | "poll_option"
  | "article_title"
  | "article_body"
  | "profile_name"
  | "headline"
  | "about"
  | "experience"
  | "connection_note"
  | "message"
  | "inmail_subject"
  | "inmail_body"
  | "company_tagline"
  | "company_about";

export type LinkedInConstraintVerification = "documented" | "observed" | "account_dependent";

export interface LinkedInTextConstraint {
  id: LinkedInConstraintId;
  group: LinkedInConstraintGroup;
  label: string;
  limit: number;
  note: string;
  fold?: number;
  verification: LinkedInConstraintVerification;
  sourceUrl?: string;
  lastReviewed: string;
}

export const LINKEDIN_POST_LIMIT = 3000;
export const LINKEDIN_HEADLINE_LIMIT = 220;
export const LINKEDIN_ABOUT_LIMIT = 2600;

export const LINKEDIN_CONSTRAINT_GROUPS: ReadonlyArray<{
  id: LinkedInConstraintGroup;
  label: string;
}> = [
  { id: "publishing", label: "Publishing" },
  { id: "profile", label: "Profile" },
  { id: "messaging", label: "Messaging" },
  { id: "company", label: "Company" },
];

export const LINKEDIN_TEXT_CONSTRAINTS: readonly LinkedInTextConstraint[] = [
  {
    id: "post",
    group: "publishing",
    label: "Post",
    limit: LINKEDIN_POST_LIMIT,
    note: "Standard personal or company feed post",
    fold: 210,
    verification: "documented",
    sourceUrl: "https://www.linkedin.com/help/linkedin/answer/a528176/",
    lastReviewed: "2026-09-03",
  },
  {
    id: "comment",
    group: "publishing",
    label: "Comment",
    limit: 1250,
    note: "Comment or reply on a post",
    verification: "observed",
    lastReviewed: "2026-09-03",
  },
  {
    id: "poll_question",
    group: "publishing",
    label: "Poll question",
    limit: 140,
    note: "Question text for a poll",
    verification: "documented",
    sourceUrl: "https://www.linkedin.com/help/linkedin/answer/a527270/",
    lastReviewed: "2026-09-03",
  },
  {
    id: "poll_option",
    group: "publishing",
    label: "Poll option",
    limit: 30,
    note: "One poll answer option",
    verification: "documented",
    sourceUrl: "https://www.linkedin.com/help/linkedin/answer/a527270/",
    lastReviewed: "2026-09-03",
  },
  {
    id: "article_title",
    group: "publishing",
    label: "Article title",
    limit: 100,
    note: "Title of a LinkedIn article",
    verification: "observed",
    lastReviewed: "2026-09-03",
  },
  {
    id: "article_body",
    group: "publishing",
    label: "Article body",
    limit: 125000,
    note: "Long-form LinkedIn article body",
    verification: "documented",
    sourceUrl: "https://www.linkedin.com/help/linkedin/answer/a522483/",
    lastReviewed: "2026-09-03",
  },
  {
    id: "profile_name",
    group: "profile",
    label: "Profile name",
    limit: 104,
    note: "Combined first and last name estimate",
    verification: "account_dependent",
    lastReviewed: "2026-09-03",
  },
  {
    id: "headline",
    group: "profile",
    label: "Headline",
    limit: LINKEDIN_HEADLINE_LIMIT,
    note: "Personal profile headline",
    verification: "observed",
    lastReviewed: "2026-09-03",
  },
  {
    id: "about",
    group: "profile",
    label: "About",
    limit: LINKEDIN_ABOUT_LIMIT,
    note: "Personal profile About section",
    fold: 300,
    verification: "observed",
    lastReviewed: "2026-09-03",
  },
  {
    id: "experience",
    group: "profile",
    label: "Experience",
    limit: 2000,
    note: "Description for one experience entry",
    verification: "observed",
    lastReviewed: "2026-09-03",
  },
  {
    id: "connection_note",
    group: "messaging",
    label: "Connection note",
    limit: 300,
    note: "Personalized invitation note; availability and limits can vary",
    verification: "account_dependent",
    lastReviewed: "2026-09-03",
  },
  {
    id: "message",
    group: "messaging",
    label: "Message",
    limit: 8000,
    note: "Regular LinkedIn direct message",
    verification: "account_dependent",
    lastReviewed: "2026-09-03",
  },
  {
    id: "inmail_subject",
    group: "messaging",
    label: "InMail subject",
    limit: 200,
    note: "Subject line for a Premium InMail",
    verification: "documented",
    sourceUrl: "https://www.linkedin.com/help/linkedin/answer/a411986/",
    lastReviewed: "2026-09-03",
  },
  {
    id: "inmail_body",
    group: "messaging",
    label: "InMail body",
    limit: 1900,
    note: "Body of a Premium InMail",
    verification: "documented",
    sourceUrl: "https://www.linkedin.com/help/linkedin/answer/a411986/",
    lastReviewed: "2026-09-03",
  },
  {
    id: "company_tagline",
    group: "company",
    label: "Company tagline",
    limit: 120,
    note: "Tagline on a LinkedIn Page",
    verification: "account_dependent",
    lastReviewed: "2026-09-03",
  },
  {
    id: "company_about",
    group: "company",
    label: "Company About",
    limit: 2000,
    note: "Overview on a LinkedIn Page",
    verification: "account_dependent",
    lastReviewed: "2026-09-03",
  },
];

export const DEFAULT_LINKEDIN_CONSTRAINT = LINKEDIN_TEXT_CONSTRAINTS[0];

export function getLinkedInConstraint(id: LinkedInConstraintId): LinkedInTextConstraint {
  return LINKEDIN_TEXT_CONSTRAINTS.find((constraint) => constraint.id === id)
    ?? DEFAULT_LINKEDIN_CONSTRAINT;
}

export function getLinkedInConstraintsByGroup(
  group: LinkedInConstraintGroup
): readonly LinkedInTextConstraint[] {
  return LINKEDIN_TEXT_CONSTRAINTS.filter((constraint) => constraint.group === group);
}
