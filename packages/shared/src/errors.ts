import { z } from "zod";

/** Canonical API error codes (build spec S1). HTTP status lives in the API layer. */
export const ErrorCodes = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  NOT_FOUND: "NOT_FOUND",
  DUPLICATE_APPLICATION: "DUPLICATE_APPLICATION",
  ELIGIBILITY_FAILED: "ELIGIBILITY_FAILED",
  DEADLINE_PASSED: "DEADLINE_PASSED",
  INVALID_STATE_TRANSITION: "INVALID_STATE_TRANSITION",
  RATE_LIMITED: "RATE_LIMITED",
  INTERNAL_ERROR: "INTERNAL_ERROR",
} as const;

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];

/** The one error shape every API response uses on failure. */
export const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.record(z.unknown()).optional(),
    request_id: z.string(),
  }),
});

export type ApiErrorResponse = z.infer<typeof ApiErrorSchema>;
