import type {
  AgentRole,
  ProviderCallRequest,
  ProviderResult,
} from "../domain/types";
import type { LlmProvider } from "./provider";

export type FakeResponses = Partial<Record<AgentRole, ProviderResult[]>>;

export class FakeLlmProvider implements LlmProvider {
  readonly id = "fake";
  readonly model = "deterministic-test-model";
  readonly calls: ProviderCallRequest[] = [];
  private readonly responses: FakeResponses;

  constructor(responses: FakeResponses) {
    this.responses = Object.fromEntries(
      Object.entries(responses).map(([role, values]) => [role, [...values]]),
    );
  }

  async generate(request: ProviderCallRequest): Promise<ProviderResult> {
    this.calls.push(structuredClone(request));
    const queue = this.responses[request.role];
    return queue?.shift() ?? { ok: false, error: "provider_error" };
  }
}
