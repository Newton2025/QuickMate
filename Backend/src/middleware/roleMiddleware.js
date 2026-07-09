const { AppError } = require('../utils/response');

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return next(new AppError(`Access denied: ${role} role required`, 403, 'FORBIDDEN'));
    }
    next();
  };
}

const requireCustomer = requireRole('customer');
const requirePartner = requireRole('partner');
const requireAdmin = requireRole('admin');

module.exports = { requireCustomer, requirePartner, requireAdmin, requireRole };
