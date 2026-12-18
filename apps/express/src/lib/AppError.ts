import { ErrorCodes, type ErrorCode } from "@placepath/shared";

/** HTTP status per error code (build spec S1). */
export const ErrorStatus: Record<ErrorCode, number> = {
  [ErrorCodes.VALIDATION_ERROR]: 400,
  [ErrorCodes.UNAUTHORIZED]: 401,
  [ErrorCodes.FORBIDDEN]: 403,
  [ErrorCodes.NOT_FOUND]: 404,
  [ErrorCodes.DUPLICATE_APPLICATION]: 409,
  [ErrorCodes.ELIGIBILITY_FAILED]: 422,
  [ErrorCodes.DEADLINE_PASSED]: 422,
  [ErrorCodes.INVALID_STATE_TRANSITION]: 409,
  [ErrorCodes.RATE_LIMITED]: 429,
  [ErrorCodes.INTERNAL_ERROR]: 500,
};

/**
 * Operational error: expected, user-safe, carries a canonical code.
 * Anything that is not an AppError is a programmer error -> 500.
 */
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details?: Record<string, unknown>;

  constructor(code: ErrorCode, message: string, details?: Record<string, unknown>) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = ErrorStatus[code];
    this.details = details;
  }
}
