/**
 * Standardized API success response wrapper.
 */
export function successResponse(res, data = null, message = 'Success', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

/**
 * Standardized API paginated response wrapper.
 */
export function paginatedResponse(res, data = [], total = 0, page = 1, limit = 10) {
  const pages = Math.ceil(total / limit) || 1;
  return res.status(200).json({
    success: true,
    data,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages,
    },
  });
}
