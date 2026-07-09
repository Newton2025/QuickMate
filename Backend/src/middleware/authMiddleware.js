const { verifyToken } = require('../utils/jwt');
const { AppError } = require('../utils/response');

function authMiddleware(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const token = header.slice(7);
    const payload = verifyToken(token);

    if (!payload.id || !payload.role || !payload.email) {
      throw new AppError('Invalid token payload', 401, 'INVALID_TOKEN');
    }

    req.user = {
      id: payload.id,
      email: payload.email,
      role: payload.role,
    };

    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return next(new AppError('Invalid or expired token', 401, 'INVALID_TOKEN'));
    }
    next(err);
  }
}

module.exports = authMiddleware;
