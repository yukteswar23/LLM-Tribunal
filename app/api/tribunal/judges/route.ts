import { NextResponse } from "next/server";

import {
  JUDGE_ROLES,
  isJudgeRole,
  type AdvocateRunResult,
  type JudgeRole,
  type JudgeRunResult,
} from "@/lib/domain/types";
import { createOpenRouterProviderFromEnv } from "@/lib/llm/openrouter-provider";
import { runJudges } from "@/lib/orchestration/run-judges";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = parseRequest(body);
    if (!parsed) {
      return NextResponse.json(
        { error: "Invalid judge request." },
        { status: 400 },
      );
    }
    const stage = await runJudges({
      provider: createOpenRouterProviderFromEnv(),
      advocates: parsed.advocates,
      existing: parsed.existing,
      roles: parsed.roles,
    });
    return NextResponse.json(stage, {
      status: stage.status === "blocked" ? 409 : 200,
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "The judge stage could not be started. Check server configuration and try again.",
      },
      { status: 503 },
    );
  }
}

function parseRequest(body: unknown):
  | {
      advocates: AdvocateRunResult;
      roles: JudgeRole[];
      existing?: Partial<JudgeRunResult>;
    }
  | undefined {
  if (!body || typeof body !== "object") return undefined;
  const value = body as {
    advocates?: unknown;
    roles?: unknown;
    existing?: unknown;
  };
  const roles = value.roles ?? JUDGE_ROLES;
  if (!value.advocates || typeof value.advocates !== "object") return undefined;
  if (
    !Array.isArray(roles) ||
    !roles.every((role) => typeof role === "string" && isJudgeRole(role))
  ) {
    return undefined;
  }
  if (
    value.existing !== undefined &&
    (!value.existing || typeof value.existing !== "object")
  ) {
    return undefined;
  }
  return {
    advocates: value.advocates as AdvocateRunResult,
    roles: [...new Set(roles)] as JudgeRole[],
    existing: value.existing as Partial<JudgeRunResult> | undefined,
  };
}
