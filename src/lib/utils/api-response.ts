import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ data }, { status });
}

export function fail(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status });
}

export function handleApiError(err: unknown) {
  if (err instanceof ZodError) {
    return fail("Validation failed", 400, err.flatten());
  }
  if (err instanceof Error) {
    if (err.message === "UNAUTHORIZED") return fail("Authentication required", 401);
    if (err.message === "FORBIDDEN") return fail("You do not have permission", 403);
    if (err.message === "NOT_FOUND") return fail("Resource not found", 404);
    return fail(err.message, 400);
  }
  return fail("Unexpected server error", 500);
}
