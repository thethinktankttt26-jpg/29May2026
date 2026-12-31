
import { NextResponse } from "next/server";

import { ProductIdentityService } from "@/services/productIdentity/service/ProductIdentityService";
import { ProductFingerprintService } from "@/services/productIdentity/service/ProductFingerprintService";
import { SupabaseProductIdentityRepository } from "@/services/productIdentity/repository/SupabaseProductIdentityRepository";
import { WatchlistIntelligenceService } from "@/services/watchlist/service/WatchlistIntelligenceService";
import { SupabaseWatchRepository } from "@/services/watchlist/repository/SupabaseWatchRepository";
import { supabase } from "@/services/extraction/repository/supabaseClient";

import { ProductCategoryResolver } from "@/services/productIdentity/service/ProductCategoryResolver";
import { RetailerResolver } from "@/services/extraction/execution/RetailerResolver";


// =====================================
// REGISTER / REACTIVATE WATCH
// =====================================

export async function POST(request: Request) {
  try {
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const accessToken = authorization.substring(7);

    const {
      data: authData,
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (authError || !authData?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const {
      retailerId,
      productName,
      brand,
      category,
      productUrl,
      selectedSize,
      selectedColour,
      targetPrice,
    } = body;

    if (!retailerId || !productName) {
      return NextResponse.json(
        { error: "Missing required watch registration data" },
        { status: 400 }
      );
    }

    const identityRepository =
      new SupabaseProductIdentityRepository();

    const fingerprintService =
      new ProductFingerprintService();

    const identityService =
      new ProductIdentityService(
        identityRepository,
        fingerprintService
      );

    const watchRepository =
      new SupabaseWatchRepository();

    const watchlistService =
      new WatchlistIntelligenceService(
        watchRepository
      );

    // Resolve category automatically only when the app has not supplied one.
// Preserve the existing retailerId used by identity registration.

let resolvedCategory: string | undefined =
  category || undefined;

if (!resolvedCategory && productUrl) {
  try {
    const retailerResolver = new RetailerResolver();

    const resolvedRetailerId =
      await retailerResolver.resolve({
        productUrl,
        retailerId,
        category: "",
      });

    const categoryResolver = new ProductCategoryResolver();

    resolvedCategory = await categoryResolver.resolve({
      retailerId: resolvedRetailerId,
      productUrl,
      productName,
    }) ?? undefined;

    console.log("CATEGORY INPUT DEBUG:", {
  retailerId,
  productName,
  productUrl,
  resolvedRetailerId,
});

    console.log(
      "AUTOMATIC CATEGORY RESOLUTION:",
      resolvedCategory ?? "UNRESOLVED"
    );

  } catch (categoryError) {
    console.warn(
      "CATEGORY RESOLUTION FAILED:",
      categoryError
    );

    // Category resolution must not prevent watch registration.
    resolvedCategory = undefined;
  }
}

const identity = await identityService.resolve({
  retailerId,
  productName,
  brand: brand ?? "",
  category: resolvedCategory,
  productUrl,
});

    const decision = await watchlistService.resolve(
      authData.user.id,
      identity.id,
      selectedSize || undefined,
      selectedColour || undefined,
      targetPrice != null
        ? String(targetPrice)
        : undefined
    );

    return NextResponse.json({
      success: true,
      identityId: identity.id,
      watchId: decision.watch.id,
      alreadyWatching: decision.alreadyWatching,
    });

  } catch (error) {
    console.error("WATCHLIST REGISTER ERROR:", error);

    return NextResponse.json(
      { error: "Watch registration failed" },
      { status: 500 }
    );
  }
}


// =====================================
// DEACTIVATE WATCH
// =====================================

export async function DELETE(request: Request) {
  try {
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const accessToken = authorization.substring(7);

    const {
      data: authData,
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (authError || !authData?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { watchId } = await request.json();

    if (!watchId || typeof watchId !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid watchId" },
        { status: 400 }
      );
    }

    const watchRepository =
      new SupabaseWatchRepository();

    await watchRepository.deactivate(
      authData.user.id,
      watchId
    );

    return NextResponse.json({
      success: true,
      watchId,
      active: false,
    });

  } catch (error) {
    console.error("WATCHLIST DELETE ERROR:", error);

    return NextResponse.json(
      { error: "Watch deactivation failed" },
      { status: 500 }
    );
  }
}
