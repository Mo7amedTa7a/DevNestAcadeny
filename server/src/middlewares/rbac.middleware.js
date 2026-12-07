const { AppError } = require('../utils/AppError');
const { ROLES, ERROR_CODES } = require('../utils/constants');

/**
 * Role-Based Access Control middleware.
 * Must be used AFTER protect middleware (requires req.user).
 *
 * @param {...string} roles - Allowed roles (e.g., 'admin', 'instructor', 'student')
 * @returns {Function} Express middleware
 */
const requireRole = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(
      new AppError(
        'You do not have permission to perform this action',
        403,
        ERROR_CODES.AUTH_FORBIDDEN
      )
    );
  }

  next();
};

/**
 * Check whether an authenticated admin/instructor user has access to a courseId.
 *
 * @param {object} user - req.user object from protect middleware
 * @param {string|import('mongoose').Types.ObjectId} courseId
 * @returns {boolean}
 */
const hasCourseAccess = (user, courseId) => {
  if (!user) return false;
  if (user.role === ROLES.ADMIN) return true;
  if (user.role !== ROLES.INSTRUCTOR || !courseId) return false;
  const target = courseId.toString();
  return (user.assignedCourses || []).includes(target);
};

/**
 * Assert track-level authorization for instructors (admins bypass).
 * Throws 403 AUTH_FORBIDDEN if the instructor is not assigned to the target course.
 *
 * @param {object} user
 * @param {string|import('mongoose').Types.ObjectId} courseId
 */
const assertCourseAccess = (user, courseId) => {
  if (!hasCourseAccess(user, courseId)) {
    throw new AppError(
      'غير مصرح لك بالوصول إلى هذا المسار التدريبي',
      403,
      ERROR_CODES.AUTH_FORBIDDEN
    );
  }
};

module.exports = { requireRole, hasCourseAccess, assertCourseAccess };
