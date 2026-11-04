import { type Session } from "next-auth";

import { env } from "~/env.mjs";

// Accounts listed in ADMIN_EMAILS (comma-separated) can read every team's
// submission and the participant email list. Unset or empty means no admins.
let adminEmails: Set<string> | undefined;

const getAdminEmails = () => {
  adminEmails ??= new Set(
    (env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  );
  return adminEmails;
};

export const isAdminEmail = (email: string | null | undefined) =>
  !!email && getAdminEmails().has(email.trim().toLowerCase());

export const isAdmin = (session: Session | null) =>
  isAdminEmail(session?.user.email);
