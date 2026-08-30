import {
  Retailer,
} from "./retailerTypes";


const normalizeRetailerName = (
  value: string,
): string => {

  return value
    .trim()
    .toLowerCase()
    .replace(
      /&/g,
      " and ",
    )
    .replace(
      /[^a-z0-9]+/g,
      " ",
    )
    .split(/\s+/)
    .filter(
      token =>
        token !== "uk" &&
        token !== "usa" &&
        token !== "us" &&
        token !== "gb" &&
        token !== "group" &&
        token !== "limited" &&
        token !== "ltd" &&
        token !== "plc" &&
        token !== "inc",
    )
    .join(" ");
};


export function matchRetailer(
  retailers: Retailer[],
  candidate: string | null,
): Retailer | null {

  if (
    !candidate ||
    !candidate.trim()
  ) {

    return null;

  }


  const normalizedCandidate =
    normalizeRetailerName(
      candidate,
    );


  if (
    !normalizedCandidate
  ) {

    return null;

  }


  const exactMatch =
    retailers.find(
      retailer =>
        normalizeRetailerName(
          retailer.retailer_name,
        ) === normalizedCandidate,
    );


  if (exactMatch) {

    return exactMatch;

  }


  const containedMatches =
    retailers.filter(
      retailer => {

        const normalizedRetailer =
          normalizeRetailerName(
            retailer.retailer_name,
          );


        return (
          normalizedRetailer.includes(
            normalizedCandidate,
          ) ||
          normalizedCandidate.includes(
            normalizedRetailer,
          )
        );

      },
    );


  if (
    containedMatches.length === 1
  ) {

    return containedMatches[0];

  }


  return null;

}
