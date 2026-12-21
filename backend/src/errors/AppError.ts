/**
 * Base operational error class with an HTTP status code.
 */
export class AppError extends Error {
  public readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * 400 Bad Request error for invalid client input.
 */
export class ValidationError extends AppError {
  constructor(message: string) {
    super(400, message);
  }
}

/**
 * 401 Unauthorized error for missing, invalid, or expired authentication.
 */
export class UnauthorizedError extends AppError {
  constructor(message = "Unauthorized") {
    super(401, message);
  }
}

/**
 * 404 Not Found error for missing resources or routes.
 */
export class NotFoundError extends AppError {
  constructor(message = "Resource not found") {
    super(404, message);
  }
}

/**
 * 409 Conflict error for resource state conflicts such as duplicate emails.
 */
export class ConflictError extends AppError {
  constructor(message = "Conflict") {
    super(409, message);
  }
}
