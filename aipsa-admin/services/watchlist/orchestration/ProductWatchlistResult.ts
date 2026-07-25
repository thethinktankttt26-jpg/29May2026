import { ProductIdentity } from "../../productIdentity/domain/ProductIdentity";
import { WatchDecision } from "../domain/WatchDecision";

export interface ProductWatchlistResult {
  identity: ProductIdentity;

  decision: WatchDecision;
}