//src\lib\fsrs.tsx
import {
  generatorParameters,
  fsrs as createFsrs,
  FSRS,
  Rating,
  Card as FSRSCard

} from "ts-fsrs";

const fsrsParams = generatorParameters({
  enable_fuzz: false,
  enable_short_term: true,
  maximum_interval: 1000,
});

// Instantiate a single scheduler instance for your entire app
export const fsrs: FSRS = createFsrs(fsrsParams);

// Optionally, re-export the Rating enum and other types
export { Rating };

// Helper to revive Dates on the JSON blob
export function reviveCard(json: unknown): FSRSCard {
  const j = json as FSRSCard & { due: string; last_review?: string };

  return {
    ...j,
    due: new Date(j.due),
    last_review: j.last_review ? new Date(j.last_review) : undefined,
  };
}