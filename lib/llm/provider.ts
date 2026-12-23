import type { ProviderCallRequest, ProviderResult } from "../domain/types";

export interface LlmProvider {
  readonly id: string;
  readonly model: string;
  generate(request: ProviderCallRequest): Promise<ProviderResult>;
}
