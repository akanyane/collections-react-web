import { useEffect, useState } from "react";
import { UNIVERSES } from "./registry";
import type { CharacterPage, Universe } from "./types";

type CharactersState =
  | { status: "loading"; data?: undefined; error?: undefined }
  | { status: "ready"; data: CharacterPage; error?: undefined }
  | { status: "error"; data?: undefined; error: string };

export const useCharacters = (
  universe: Universe,
  page: number,
  query: string,
) => {
  const [state, setState] = useState<CharactersState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `attempt` re-runs the request when the user hits "Try again"
  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading" });
    // Debounce typing in the search box.
    const timer = setTimeout(
      () => {
        universe.adapter
          .list({ page, query, signal: controller.signal })
          .then((data) => setState({ status: "ready", data }))
          .catch((error: unknown) => {
            if (controller.signal.aborted) return;
            setState({
              status: "error",
              error:
                error instanceof Error
                  ? error.message
                  : "Something went wrong.",
            });
          });
      },
      query ? 250 : 0,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [universe, page, query, attempt]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
};

/** Total characters per universe, for the hub's progress rings. */
export const useUniverseTotals = () => {
  const [totals, setTotals] = useState<Record<string, number>>({});

  useEffect(() => {
    let active = true;
    for (const { theme, adapter } of UNIVERSES) {
      adapter
        .count()
        .then((total) => {
          if (active) setTotals((t) => ({ ...t, [theme.id]: total }));
        })
        .catch(() => {
          // The ring just shows "—" until the API answers.
        });
    }
    return () => {
      active = false;
    };
  }, []);

  return totals;
};
