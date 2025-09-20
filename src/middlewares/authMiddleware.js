/**
 * Middleware để kiểm tra xem user đã đăng nhập hay chưa
 * Kiểm tra session có tồn tại và có userId hay không
 */
const requireAuth = (req, res, next) => {
  if (req.session && req.session.userId) {
    // User đã đăng nhập, cho phép truy cập
    next();
  } else {
    // User chưa đăng nhập, trả về lỗi 401
    res.status(401).json({
      error: 'Unauthorized',
      message: 'You must be logged in to access this resource',
      session: {
        exists: !!req.session,
        userId: req.session?.userId || null
      }
    });
  }
};

/**
 * Middleware để kiểm tra xem user đã đăng nhập hay chưa (không bắt buộc)
 * Chỉ thêm thông tin user vào request nếu có session
 */
const optionalAuth = (req, res, next) => {
  if (req.session && req.session.userId) {
    req.user = {
      id: req.session.userId,
      username: req.session.username,
      email: req.session.email
    };
  }
  next();
};

module.exports = {
  requireAuth,
  optionalAuth
};
