import { RuntimePackage } from "../contracts/runtimePackage";

export interface RuntimePackageDeploymentService {
  deploy(blueprint: unknown): Promise<RuntimePackage>;
}