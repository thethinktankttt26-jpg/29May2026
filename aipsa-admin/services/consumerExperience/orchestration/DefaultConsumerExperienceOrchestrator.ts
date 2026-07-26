import {
  ConsumerExperience,
} from "../contracts/ConsumerExperience";

import {
  ConsumerExperienceService,
} from "../service/ConsumerExperienceService";

import {
  DefaultConsumerExperienceService,
} from "../service/DefaultConsumerExperienceService";

import {
  ConsumerExperienceOrchestrator,
} from "./ConsumerExperienceOrchestrator";

export class DefaultConsumerExperienceOrchestrator
  implements ConsumerExperienceOrchestrator {

  constructor(

    private readonly service:
      ConsumerExperienceService =
        new DefaultConsumerExperienceService(),

  ) {}

  async getExperience(

    retailerId: string,

    productId: string,

  ): Promise<ConsumerExperience> {

    return this.service.getExperience(

      retailerId,

      productId,

    );

  }

}