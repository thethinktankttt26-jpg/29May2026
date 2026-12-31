export type FastLineDecision =
  | "UNCHANGED"
  | "CHANGED"
  | "NO_SIGNAL";

export interface FastLineResult {
  decision: FastLineDecision;
  signalType: "ETAG" | "LAST_MODIFIED" | null;
  signal: string | null;
}

const FAST_LINE_TIMEOUT_MS = 10_000;

export async function checkFastLine(
  url: string,
  previousSignalType: "ETAG" | "LAST_MODIFIED" | null,
  previousSignal: string | null,
): Promise<FastLineResult> {
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    FAST_LINE_TIMEOUT_MS,
  );

  try {
    const response = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; AIPSA Monitoring/1.0)",
        "Accept":
          "text/html,application/xhtml+xml",
      },
    });

    if (!response.ok) {
      return {
        decision: "NO_SIGNAL",
        signalType: null,
        signal: null,
      };
    }

    const etag = response.headers.get("etag");
    const lastModified = response.headers.get("last-modified");

    if (etag) {
      return {
        decision:
          previousSignalType === "ETAG" &&
          previousSignal === etag
            ? "UNCHANGED"
            : "CHANGED",
        signalType: "ETAG",
        signal: etag,
      };
    }

    if (lastModified) {
      return {
        decision:
          previousSignalType === "LAST_MODIFIED" &&
          previousSignal === lastModified
            ? "UNCHANGED"
            : "CHANGED",
        signalType: "LAST_MODIFIED",
        signal: lastModified,
      };
    }

    return {
      decision: "NO_SIGNAL",
      signalType: null,
      signal: null,
    };
  } catch {
    // Timeout or HEAD failure must never stop full monitoring.
    return {
      decision: "NO_SIGNAL",
      signalType: null,
      signal: null,
    };
  } finally {
    clearTimeout(timeout);
  }
}