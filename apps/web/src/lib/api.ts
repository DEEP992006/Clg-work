import { ApiErrorSchema, type ApiErrorResponse } from "@placepath/shared";

/**
 * Typed API client. Base URL comes from NEXT_PUBLIC_API_URL.
 * Error responses are validated against the shared schema — the same
 * contract the API validates with (packages/shared).
 */
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1";

export class ApiClientError extends Error {
  readonly body: ApiErrorResponse;
  readonly status: number;

  constructor(status: number, body: ApiErrorResponse) {
    super(body.error.message);
    this.name = "ApiClientError";
    this.status = status;
    this.body = body;
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    credentials: "include",
  });

  const json: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    const parsed = ApiErrorSchema.safeParse(json);
    if (parsed.success) throw new ApiClientError(res.status, parsed.data);
    throw new Error(`API request failed with status ${res.status}`);
  }

  return json as T;
}
