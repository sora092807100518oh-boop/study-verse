export type AutoReviewRating = "known" | "review" | "instant" | "slow";

const TOGGLE_KEY = "studyverse-auto-review";
const SCHEDULE_KEY = "studyverse-auto-review-schedule";

export function isAutoReviewEnabled(): boolean {
  try {
    return window.localStorage.getItem(TOGGLE_KEY) === "on";
  } catch {
    return false;
  }
}

export function scheduleAutoReview(wordId: number | undefined, rating: AutoReviewRating): void {
  if (!wordId || !isAutoReviewEnabled()) return;
  const daysByRating: Record<AutoReviewRating, number> = {
    instant: 7,
    known: 3,
    slow: 1,
    review: 0,
  };
  try {
    const raw = JSON.parse(window.localStorage.getItem(SCHEDULE_KEY) ?? "{}");
    raw[String(wordId)] = daysByRating[rating]
      ? new Date(Date.now() + daysByRating[rating] * 86_400_000).toISOString()
      : "after-session";
    window.localStorage.setItem(SCHEDULE_KEY, JSON.stringify(raw));
  } catch {
    // Local storage is optional; the server-side answer record remains authoritative.
  }
}
