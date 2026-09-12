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

  try {

    const scheduler =
      createMonitoringScheduler();

    await scheduler.run();

    return NextResponse.json({
      status: "completed",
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
