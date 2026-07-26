import {
  RetailerHealth,
} from "../contracts/RetailerHealth";

import {
  RetailerHealthService,
} from "./RetailerHealthService";

export class DefaultRetailerHealthService
  implements RetailerHealthService {

  async getRetailerHealth(
    retailerId: string,
  ): Promise<RetailerHealth> {

    return {

      retailerId,

      retailerName: "",

      blueprintQuality: 0,

      extractionHealth: 0,

      runtimeHealth: 0,

      monitoringHealth: 0,

      overallScore: 0,

    };

  }

}