import { createContext } from "react";

// Value is { track }; track records nothing, since the ingest stores pageviews only.
export const SundayAnalyticsContext = createContext(null);
