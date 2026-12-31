
import { NextResponse } from "next/server";
import { createMonitoringScheduler } from "@/services/monitoring/bootstrap/monitoringSchedulerBootstrap";

export async function POST(request: Request) {

  const authorization =
    request.headers.get("authorization");

  const expectedSecret =
    process.env.MONITORING_INTERNAL_SECRET;

  if (
    !expectedSecret ||
    authorization !== `Bearer ${expectedSecret}`
  ) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 },
    );
  }

  const rawLimit =
    process.env.MONITORING_BATCH_LIMIT;

  let batchLimit: number | undefined;

  if (rawLimit !== undefined && rawLimit.trim() !== "") {
    const parsedLimit = Number(rawLimit);

    if (
      !Number.isInteger(parsedLimit) ||
      parsedLimit < 1
    ) {
      return NextResponse.json(
        { error: "MONITORING_BATCH_LIMIT must be a positive integer" },
        { status: 400 },
      );
    }

    batchLimit = parsedLimit;
  }

  try {
    const scheduler =
      createMonitoringScheduler();

    const body = await request.json().catch(() => ({}));

const suppressAlerts = body?.suppressAlerts === true;

const result =
  await scheduler.run(batchLimit, suppressAlerts);

    return NextResponse.json({
      status: result.failed === 0
        ? "completed"
        : result.succeeded === 0
          ? "failed"
          : "completed_with_errors",
      batchLimit: batchLimit ?? "all",
      ...result,
    });

  } catch (error) {
    console.error(
      "Daily monitoring run failed",
      error,
    );

    return NextResponse.json(
      { error: "Monitoring run failed" },
      { status: 500 },
    );
  }
}
