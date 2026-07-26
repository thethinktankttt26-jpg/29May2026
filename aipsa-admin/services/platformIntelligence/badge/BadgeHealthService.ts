import {
  BadgeHealth,
} from "../contracts/BadgeHealth";

export interface BadgeHealthService {

  getBadgeHealth(
    retailerId: string,
  ): Promise<BadgeHealth>;

}