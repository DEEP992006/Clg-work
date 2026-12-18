import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { ErrorCodes, type ApiErrorResponse } from "@placepath/shared";
import { AppError } from "../lib/AppError";
import { logger } from "../lib/logger";

function sendError(res: Response, status: number, body: ApiErrorResponse): void {
  res.status(status).json(body);
}

/** 404 for unmatched routes — same error shape as everything else. */
export function notFoundHandler(req: Request, res: Response): void {
  sendError(res, 404, {
    error: {
      code: ErrorCodes.NOT_FOUND,
      message: `Route not found: ${req.method} ${req.path}`,
      request_id: req.requestId,
    },
  });
}

/**
 * Global error handler. One shape out:
 * { error: { code, message, details, request_id } }
 * Stack traces and raw DB errors never reach the client.
 */
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    sendError(res, err.status, {
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
        request_id: req.requestId,
      },
    });
    return;
  }

  if (err instanceof ZodError) {
    sendError(res, 400, {
      error: {
        code: ErrorCodes.VALIDATION_ERROR,
        message: "Validation failed",
        details: { fields: err.flatten().fieldErrors },
        request_id: req.requestId,
      },
    });
    return;
  }

  logger.error({ err, request_id: req.requestId }, "unhandled error");
  sendError(res, 500, {
    error: {
      code: ErrorCodes.INTERNAL_ERROR,
      message: "Internal server error",
      request_id: req.requestId,
    },
  });
}
