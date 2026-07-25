import { SmartBadgeStatus } from "./smartBadgeStatus";

export interface SmartBadgeVersion {
  version: number;

  status: SmartBadgeStatus;

  createdAt: string;

  approvedAt?: string;

  publishedAt?: string;
}