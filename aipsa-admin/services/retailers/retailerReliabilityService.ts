import { supabase } from "@/services/extraction/repository/supabaseClient";

export interface RetailerReliability {
  retailerId: string;
  activeGroup: 1 | 2;
  consecutiveFailures: number;
  lastFailureAt: string | null;
  lastFailureReason: string | null;
}

export async function getRetailerReliability(): Promise<
  RetailerReliability[]
> {
  const { data, error } = await supabase
    .from("retailer_monitoring_reliability")
    .select(
      `
        retailer_id,
        active_group,
        consecutive_failures,
        last_failure_at,
        last_failure_reason
      `
    );

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) => ({
    retailerId: row.retailer_id,
    activeGroup: row.active_group,
    consecutiveFailures: row.consecutive_failures,
    lastFailureAt: row.last_failure_at,
    lastFailureReason: row.last_failure_reason,
  }));
}
