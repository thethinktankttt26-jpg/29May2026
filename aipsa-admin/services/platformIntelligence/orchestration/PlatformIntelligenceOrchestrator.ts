import {
  PlatformIntelligence,
} from "../contracts/PlatformIntelligence";

import {
  PlatformIntelligenceService,
} from "../service/PlatformIntelligenceService";

export class PlatformIntelligenceOrchestrator {

  constructor(

    private readonly service:
      PlatformIntelligenceService,

  ) {}

  async getPlatformIntelligence():
    Promise<PlatformIntelligence> {

    return this.service.getPlatformIntelligence();

  }

}