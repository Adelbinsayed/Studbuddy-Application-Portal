import { ApiError } from '../utils/ApiError.js';

/**
 * Role-Based Access Control (RBAC) Middleware.
 * Restricts route access to specified allowed roles.
 *
 * @param {...string} allowedRoles - List of authorized roles ('student', 'agent', 'university', 'admin')
 */
export function rbacMiddleware(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required before role check'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, `Access denied: Requires one of [${allowedRoles.join(', ')}] role`));
    }

    next();
  };
}
