import {
  PlatformIntelligence,
} from "../contracts/PlatformIntelligence";

export interface PlatformIntelligenceService {

  getPlatformIntelligence(): Promise<PlatformIntelligence>;

}