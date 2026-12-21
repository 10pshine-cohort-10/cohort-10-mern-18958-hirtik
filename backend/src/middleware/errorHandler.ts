import type { NextFunction, Request, Response } from "express";
import { logger } from "../config/logger";
import { AppError, NotFoundError } from "../errors/AppError";

interface BodyParserSyntaxError extends SyntaxError {
  status?: number;
  statusCode?: number;
  type?: string;
  body?: unknown;
}

function isJsonParseError(err: unknown): err is BodyParserSyntaxError {
  if (!(err instanceof SyntaxError)) {
    return false;
  }
  const candidate = err as BodyParserSyntaxError;
  return (
    candidate.type === "entity.parse.failed" ||
    ((candidate.status === 400 || candidate.statusCode === 400) && "body" in candidate)
  );
}

/**
 * Forwards unmatched routes as a 404 NotFoundError.
 */
export function notFoundHandler(_req: Request, _res: Response, next: NextFunction): void {
  next(new NotFoundError("Route not found"));
}

/**
 * Global error-handling middleware returning `{ error: { message } }`.
 */
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (isJsonParseError(err)) {
    res.status(400).json({ error: { message: "Invalid JSON payload" } });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: { message: err.message } });
    return;
  }

  logger.error({ err, method: req.method, path: req.originalUrl }, "Unhandled error");
  res.status(500).json({ error: { message: "Internal server error" } });
}
