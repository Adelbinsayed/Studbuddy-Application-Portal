/**
 * Standard application error class.
 * Services and controllers throw instances of ApiError instead of raw Error
 * so central error handling middleware responds with consistent status codes.
 */
export class ApiError extends Error {
  /**
   * @param {number} statusCode - HTTP Status Code (400, 401, 403, 404, 422, 500)
   * @param {string} message - Human-readable error message
   */
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}
