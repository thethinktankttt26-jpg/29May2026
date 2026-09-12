import { NextResponse } from "next/server";

import {
  getRetailerReliability,
} from "@/services/retailers/retailerReliabilityService";

export async function GET() {
  try {
    const reliability =
      await getRetailerReliability();

    return NextResponse.json(
      reliability
    );
  } catch (error) {
    console.error(
      "RETAILER RELIABILITY LOAD ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error:
          "Failed to load retailer monitoring reliability.",
      },
      {
        status: 500,
      },
    );
  }
}
