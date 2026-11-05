import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { api, type RatingSummary } from '../services/api';

const EMPTY: RatingSummary = { average: 0, count: 0 };

interface RatingsContextValue {
  /** Average rating and count for a destination (zeros when unknown or the server is down). */
  getSummary: (destinationId: string) => RatingSummary;
  /** Replaces one destination's summary, e.g. right after the user rates it. */
  setSummary: (destinationId: string, summary: RatingSummary) => void;
  refresh: () => Promise<void>;
}

const RatingsContext = createContext<RatingsContextValue | undefined>(undefined);

/** Loads the rating summaries once so cards can show stars. Failures are silent: cards just show no stars. */
export function RatingsProvider({ children }: { children: ReactNode }) {
  const [summaries, setSummaries] = useState<Record<string, RatingSummary>>({});

  const refresh = useCallback(async () => {
    try {
      const { ratings } = await api.allRatings();
      setSummaries(ratings);
    } catch {
      // Ratings are optional decoration on the cards; the details screen shows real errors.
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const getSummary = useCallback((id: string) => summaries[id] ?? EMPTY, [summaries]);
  const setSummary = useCallback((id: string, summary: RatingSummary) => {
    setSummaries((current) => ({ ...current, [id]: summary }));
  }, []);

  const value = useMemo(() => ({ getSummary, setSummary, refresh }), [getSummary, setSummary, refresh]);
  return <RatingsContext.Provider value={value}>{children}</RatingsContext.Provider>;
}

const FALLBACK: RatingsContextValue = {
  getSummary: () => EMPTY,
  setSummary: () => {},
  refresh: async () => {},
};

/** Safe to use outside the provider (returns empty ratings), so isolated components still render. */
export function useRatings(): RatingsContextValue {
  return useContext(RatingsContext) ?? FALLBACK;
}
