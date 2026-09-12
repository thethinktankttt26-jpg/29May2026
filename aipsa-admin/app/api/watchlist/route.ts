import { NextResponse } from "next/server";

import { ProductIdentityService } from "@/services/productIdentity/service/ProductIdentityService";
import { ProductFingerprintService } from "@/services/productIdentity/service/ProductFingerprintService";
import { SupabaseProductIdentityRepository } from "@/services/productIdentity/repository/SupabaseProductIdentityRepository";
import { WatchlistIntelligenceService } from "@/services/watchlist/service/WatchlistIntelligenceService";
import { SupabaseWatchRepository } from "@/services/watchlist/repository/SupabaseWatchRepository";
import { supabase } from "@/services/extraction/repository/supabaseClient";

export async function POST(request: Request) {
  try {
    const authorization =
      request.headers.get("authorization");

    if (
      !authorization ||
      !authorization.startsWith("Bearer ")
    ) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        },
      );
    }

    const accessToken =
      authorization.substring(7);

    const {
      data: authData,
      error: authError,
    } =
      await supabase.auth.getUser(
        accessToken,
      );

    if (
      authError ||
      !authData?.user
    ) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        },
      );
    }

    const body =
      await request.json();

    const {
      retailerId,
      productName,
      brand,
      productUrl,
      selectedSize,
      selectedColour,
      targetPrice,
    } = body;

    if (
      !retailerId ||
      !productName
    ) {
      return NextResponse.json(
        {
          error:
            "Missing required watch registration data",
        },
        {
          status: 400,
        },
      );
    }

    const identityRepository =
      new SupabaseProductIdentityRepository();

    const fingerprintService =
      new ProductFingerprintService();

    const identityService =
      new ProductIdentityService(
        identityRepository,
        fingerprintService,
      );

    const watchRepository =
      new SupabaseWatchRepository();

    const watchlistService =
      new WatchlistIntelligenceService(
        watchRepository,
      );

    const identity =
      await identityService.resolve({
        retailerId,
        productName,
        brand: brand ?? "",
        productUrl,

      });

    const decision =
      await watchlistService.resolve(
        authData.user.id,
        identity.id,
        selectedSize || undefined,
        selectedColour || undefined,
        targetPrice != null
          ? String(targetPrice)
          : undefined,
      );

    return NextResponse.json({
      success: true,
      identityId: identity.id,
      watchId: decision.watch.id,
      alreadyWatching:
        decision.alreadyWatching,
    });
  } catch (error) {
    console.error(
      "WATCHLIST REGISTER ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error:
          "Watch registration failed",
      },
      {
        status: 500,
      },
    );
  }
}