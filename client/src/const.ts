export type OAuthEntryIntent = { schoolId?: string };
export const OAUTH_ENTRY_INTENT_KEY = "studyverse-oauth-entry-intent";

export function readOAuthEntryIntent(raw: string | null): OAuthEntryIntent | null {
  if (!raw) return null;
  try {
    const intent = JSON.parse(raw);
    if (!intent || typeof intent !== "object" || Array.isArray(intent)) return null;
    if (intent.schoolId === undefined) return {};
    if (typeof intent.schoolId !== "string" || !/^[A-Za-z0-9-]{3,32}$/.test(intent.schoolId.trim())) return null;
    return { schoolId: intent.schoolId.trim().toUpperCase() };
  } catch { return null; }
}

export function startGoogleLogin(intent: OAuthEntryIntent) {
  sessionStorage.setItem(OAUTH_ENTRY_INTENT_KEY, JSON.stringify(intent));
  const url = new URL("/api/google/oauth/start", window.location.origin);
  url.searchParams.set("origin", window.location.origin);
  window.location.assign(url.toString());
}
