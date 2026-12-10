// M3: marketing consent from the newsletter's consent events. Every rule is in the README.
import type { ConsentEvent } from "./sources.ts";

/** The rule names written into golden_lineage for the marketing_consent field. */
export const CONSENT_RULES = {
  event: "latest-newsletter-event",
  none: "no-newsletter-event",
} as const;

export type Consent = {
  granted: boolean;
  /** The deciding event, or null when there's none. */
  eventId: number | null;
  recordKey: string | null;
};

/**
 * The latest newsletter event decides; at the same instant a withdrawal beats a grant, then the
 * smaller event id. Events of other sources are ignored. No events: not granted.
 */
export function decideConsent(events: ConsentEvent[]): Consent {
  throw new Error("decideConsent isn't built yet");
}
