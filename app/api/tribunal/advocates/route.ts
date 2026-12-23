import { NextResponse } from "next/server";

import {
  ADVOCATE_ROLES,
  isAdvocateRole,
  type AdvocateRole,
  type AdvocateRunResult,
} from "@/lib/domain/types";
import { createOpenRouterProviderFromEnv } from "@/lib/llm/openrouter-provider";
import { runAdvocates } from "@/lib/orchestration/run-advocates";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = parseRequest(body);
    if (!parsed) {
      return NextResponse.json(
        { error: "Invalid advocate request." },
        { status: 400 },
      );
    }
    const results = await runAdvocates({
      provider: createOpenRouterProviderFromEnv(),
      existing: parsed.existing,
      roles: parsed.roles,
    });
    return NextResponse.json({ results });
  } catch {
    return NextResponse.json(
      {
        error:
          "The advocate stage could not be started. Check server configuration and try again.",
      },
      { status: 503 },
    );
  }
}

function parseRequest(body: unknown):
  | {
      roles: AdvocateRole[];
      existing?: Partial<AdvocateRunResult>;
    }
  | undefined {
  if (!body || typeof body !== "object") return undefined;
  const value = body as { roles?: unknown; existing?: unknown };
  const roles = value.roles ?? ADVOCATE_ROLES;
  if (
    !Array.isArray(roles) ||
    !roles.every((role) => typeof role === "string" && isAdvocateRole(role))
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
    roles: [...new Set(roles)] as AdvocateRole[],
    existing: value.existing as Partial<AdvocateRunResult> | undefined,
  };
}
