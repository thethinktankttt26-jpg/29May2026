export type FastLineDecision =
  | "UNCHANGED"
  | "CHANGED"
  | "NO_SIGNAL";

export interface FastLineResult {
  decision: FastLineDecision;
  signalType: "ETAG" | "LAST_MODIFIED" | null;
  signal: string | null;
}

export async function checkFastLine(
  url: string,
  previousSignalType: "ETAG" | "LAST_MODIFIED" | null,
  previousSignal: string | null,
): Promise<FastLineResult> {

  const response = await fetch(url, {
    method: "HEAD",
    redirect: "follow",
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; AIPSA Monitoring/1.0)",
      "Accept":
        "text/html,application/xhtml+xml",
    },
  });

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
}
