import {
  DefaultRuntimePackageCompiler,
} from "../compiler/defaultRuntimePackageCompiler";

import {
  DefaultRuntimePackageBuilder,
} from "../builder/defaultRuntimePackageBuilder";

import {
  DefaultRuntimePackageDeploymentService,
} from "../service/defaultRuntimePackageDeploymentService";

import {
  DefaultRuntimePackagePublishService,
} from "../publish/defaultRuntimePackagePublishService";

import {
  DefaultRuntimePackageOrchestrator,
} from "../orchestration/defaultRuntimePackageOrchestrator";

import {
  SupabaseRuntimePackageRepository,
} from "../repository/supabase/supabaseRuntimePackageRepository";

import {
  SupabaseBlueprintRepository,
} from "../../extraction/repository/supabaseBlueprintRepository";

export function createRuntimePackageOrchestrator() {

  const compiler =
    new DefaultRuntimePackageCompiler();

  const builder =
    new DefaultRuntimePackageBuilder(
      compiler
    );

  const deploymentService =
    new DefaultRuntimePackageDeploymentService(
      builder
    );

  const runtimePackageRepository =
    new SupabaseRuntimePackageRepository();

  const publishService =
    new DefaultRuntimePackagePublishService(
      deploymentService,
      runtimePackageRepository
    );

  const blueprintRepository =
    new SupabaseBlueprintRepository();

  return new DefaultRuntimePackageOrchestrator(
    blueprintRepository,
    publishService
  );

}