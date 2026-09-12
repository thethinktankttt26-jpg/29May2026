import { supabase } from "../../extraction/repository/supabaseClient";
import {
  RetailerReliabilityRepository,
} from "./RetailerReliabilityRepository";
import {
  RetailerReliabilityState,
} from "./RetailerReliabilityState";

interface RetailerReliabilityRow {
  retailer_id: string;
  active_group: 1 | 2;
  consecutive_failures: number;
  last_failure_at: string | null;
  last_failure_reason: string | null;
}

export class SupabaseRetailerReliabilityRepository
  implements RetailerReliabilityRepository {

  async loadState(
    retailerId: string,
  ): Promise<RetailerReliabilityState | null> {

    const { data, error } = await supabase
      .from("retailer_monitoring_reliability")
      .select(`
        retailer_id,
        active_group,
        consecutive_failures,
        last_failure_at,
        last_failure_reason
      `)
      .eq("retailer_id", retailerId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    const row =
      data as RetailerReliabilityRow;

    return {
      retailerId: row.retailer_id,
      activeGroup: row.active_group,
      consecutiveFailures:
        row.consecutive_failures,
      lastFailureAt:
        row.last_failure_at
          ? new Date(row.last_failure_at)
          : null,
      lastFailureReason:
        row.last_failure_reason,
    };
  }

  async recordFailure(
    retailerId: string,
    failureReason: string,
  ): Promise<number> {

    const { data, error } =
      await supabase.rpc(
        "record_retailer_monitoring_failure",
        {
          p_retailer_id: retailerId,
          p_failure_reason: failureReason,
        },
      );

    if (error) {
      throw error;
    }

    return Number(data);
  }

  async recordSuccess(
    retailerId: string,
  ): Promise<void> {

    const { error } =
      await supabase.rpc(
        "record_retailer_monitoring_success",
        {
          p_retailer_id: retailerId,
        },
      );

    if (error) {
      throw error;
    }
  }

}
