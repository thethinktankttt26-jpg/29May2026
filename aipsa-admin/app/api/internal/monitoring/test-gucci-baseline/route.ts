
import { NextResponse } from "next/server";

import { supabase } from "@/services/extraction/repository/supabaseClient";

import { MonitoringServiceImpl } from "@/services/monitoring/service/monitoringServiceImpl";
import { SupabaseMonitoringRepository } from "@/services/monitoring/repository/supabaseMonitoringRepository";
import { SnapshotComparisonServiceImpl } from "@/services/monitoring/comparison/snapshotComparisonServiceImpl";
import { SupabaseRetailerReliabilityRepository } from "@/services/monitoring/reliability/SupabaseRetailerReliabilityRepository";

import { PriceHistoryServiceImpl } from "@/services/deal-intelligence/history/priceHistoryServiceImpl";
import { SupabasePriceHistoryRepository } from "@/services/deal-intelligence/repository/supabasePriceHistoryRepository";
import { DealIntelligenceOrchestratorImpl } from "@/services/deal-intelligence/orchestration/dealIntelligenceOrchestratorImpl";
import { HistoricalPriceAnalyzerImpl } from "@/services/deal-intelligence/analysis/historicalPriceAnalyzerImpl";
import { DealScoreCalculatorImpl } from "@/services/deal-intelligence/scoring/dealScoreCalculatorImpl";

export const runtime = "nodejs";

const EXPECTED_WATCH_ID =
  "29e97215-e530-4862-bce9-8debf5966dec";

const EXPECTED_PRODUCT_ID =
  "1b06aaa1-1e0a-46f7-8183-3f5ca2f5694b";

const EXPECTED_PRODUCT_URL =
  "https://www.gucci.com/uk/en_gb/pr/men/shoes-for-men/winter-shoes-for-men/mens-gucci-ace-sneaker-p-A00CRCAAHKK1060";

export async function POST(request: Request) {
  const authorization = request.headers.get("authorization");
  const expectedSecret = process.env.MONITORING_INTERNAL_SECRET;

  if (
    !expectedSecret ||
    authorization !== `Bearer ${expectedSecret}`
  ) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    // Load only the specifically approved Gucci watch.
    const { data: watch, error: watchError } = await supabase
      .from("watches")
      .select(`
        id,
        user_id,
        product_identity_id,
        selected_size,
        target_price,
        active
      `)
      .eq("id", EXPECTED_WATCH_ID)
      .eq("active", true)
      .maybeSingle();

    if (watchError) throw watchError;

    if (!watch) {
      return NextResponse.json(
        { error: "The specified active Gucci watch was not found." },
        { status: 404 },
      );
    }

    if (watch.product_identity_id !== EXPECTED_PRODUCT_ID) {
      return NextResponse.json(
        { error: "Gucci product ID verification failed." },
        { status: 409 },
      );
    }

    // Independently verify the product identity.
    const { data: product, error: productError } = await supabase
      .from("product_identities")
      .select(`
        id,
        retailer_id,
        product_url,
        category
      `)
      .eq("id", EXPECTED_PRODUCT_ID)
      .maybeSingle();

    if (productError) throw productError;

    if (
  !product ||
  product.product_url !== EXPECTED_PRODUCT_URL ||
  product.category !== "Footwear" ||
  product.retailer_id !== "Gucci"
) {
      return NextResponse.json(
        { error: "Gucci product URL or category verification failed." },
        { status: 409 },
      );
    }

    // Construct the same monitoring dependencies used by the scheduler.
    const monitoringRepository =
      new SupabaseMonitoringRepository();

    // Prevent an accidental repeat of the baseline.
    const existingSnapshot =
      await monitoringRepository.loadLatestSnapshot(
        EXPECTED_PRODUCT_ID,
      );

    if (existingSnapshot) {
      return NextResponse.json(
        {
          error: "A snapshot already exists. Baseline execution refused.",
          existingSnapshot,
        },
        { status: 409 },
      );
    }

    const retailerReliabilityRepository =
      new SupabaseRetailerReliabilityRepository();

    const snapshotComparisonService =
      new SnapshotComparisonServiceImpl();

    const priceHistoryRepository =
      new SupabasePriceHistoryRepository();

    const priceHistoryService =
      new PriceHistoryServiceImpl(priceHistoryRepository);

    const historicalPriceAnalyzer =
      new HistoricalPriceAnalyzerImpl();

    const dealScoreCalculator =
      new DealScoreCalculatorImpl();

    const dealIntelligenceOrchestrator =
      new DealIntelligenceOrchestratorImpl(
        priceHistoryService,
        historicalPriceAnalyzer,
        dealScoreCalculator,
      );

    const monitoringService =
      new MonitoringServiceImpl(
        monitoringRepository,
        snapshotComparisonService,
        priceHistoryService,
        dealIntelligenceOrchestrator,
        retailerReliabilityRepository,
      );

    const result = await monitoringService.evaluate({
      productId: EXPECTED_PRODUCT_ID,
      productUrl: product.product_url,
      retailerId: product.retailer_id,
      category: product.category,
      watchlistId: watch.id,
      userId: watch.user_id,
      selectedSize: watch.selected_size,
      targetPrice: watch.target_price,
      suppressAlerts: true,
    });

    return NextResponse.json({
      status: result.status,
      baselineMode: true,
      alertsSuppressed: true,
      productId: EXPECTED_PRODUCT_ID,
      watchId: EXPECTED_WATCH_ID,
      previousSnapshot: result.previousSnapshot,
      currentSnapshot: result.currentSnapshot,
      detectedChanges: result.detectedChanges,
      dealIntelligence: result.dealIntelligence,
    });

  } catch (error) {
    console.error("Gucci baseline monitoring failed:", error);

    return NextResponse.json(
      {
        error: "Gucci baseline monitoring failed.",
        details:
          error instanceof Error
            ? error.message
            : "Unknown error",
      },
      { status: 500 },
    );
  }
}
