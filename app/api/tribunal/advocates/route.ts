import { NextResponse } from "next/server";

import {
  ADVOCATE_ROLES,
  isAdvocateRole,
  type AdvocateRole,
  type AdvocateRunResult,
} from "@/lib/domain/types";
import { createLlmProviderFromEnv } from "@/lib/llm/provider-factory";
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
      provider: createLlmProviderFromEnv(),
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
  const uniqueRoles = [...new Set(roles)] as AdvocateRole[];
  const existing = value.existing as Partial<AdvocateRunResult> | undefined;
  const selected = new Set(uniqueRoles);
  if (ADVOCATE_ROLES.some((role) => !selected.has(role) && !existing?.[role])) {
    return undefined;
  }
  return {
    roles: uniqueRoles,
    existing,
  };
}
