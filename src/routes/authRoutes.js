const express = require('express');
const { requireAuth } = require('../middlewares/authMiddleware');

const router = express.Router();

// Mock user database (trong thực tế sẽ lưu trong database)
const users = [
  {
    id: 1,
    username: 'admin',
    password: 'admin123',
    email: 'admin@example.com',
    fullName: 'Administrator'
  },
  {
    id: 2,
    username: 'user',
    password: 'user123',
    email: 'user@example.com',
    fullName: 'Regular User'
  },
  {
    id: 3,
    username: 'test',
    password: 'test123',
    email: 'test@example.com',
    fullName: 'Test User'
  }
];

/**
 * POST /auth/login
 * Đăng nhập với username và password
 * Lưu thông tin user vào session và gửi cookie về client
 */
router.post('/login', (req, res) => {
  try {
    const { username, password } = req.body;

    // Kiểm tra input
    if (!username || !password) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Username and password are required'
      });
    }

    // Tìm user trong mock database
    const user = users.find(u => u.username === username && u.password === password);

    if (!user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid username or password'
      });
    }

    // Lưu thông tin user vào session
    req.session.userId = user.id;
    req.session.username = user.username;
    req.session.email = user.email;
    req.session.fullName = user.fullName;
    req.session.loginTime = new Date().toISOString();

    // Gửi response thành công
    res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName
      },
      session: {
        sessionId: req.sessionID,
        loginTime: req.session.loginTime
      },
      cookies: {
        sessionCookie: req.session.cookie,
        note: 'Check Cookies tab in Postman to see the session cookie'
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Login failed due to server error'
    });
  }
});

/**
 * GET /auth/profile
 * Lấy thông tin profile của user đã đăng nhập
 * Yêu cầu session hợp lệ
 */
router.get('/profile', requireAuth, (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      user: {
        id: req.session.userId,
        username: req.session.username,
        email: req.session.email,
        fullName: req.session.fullName
      },
      session: {
        sessionId: req.sessionID,
        loginTime: req.session.loginTime,
        lastAccess: new Date().toISOString()
      },
      note: 'This endpoint requires valid session. Check Cookies tab in Postman.'
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to retrieve profile'
    });
  }
});

/**
 * GET /auth/logout
 * Đăng xuất và hủy session
 */
router.get('/logout', (req, res) => {
  try {
    const sessionId = req.sessionID;
    const username = req.session?.username || 'Unknown';

    // Hủy session
    req.session.destroy((err) => {
      if (err) {
        console.error('Session destruction error:', err);
        return res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to logout'
        });
      }

      // Xóa session cookie
      res.clearCookie('connect.sid');

      res.json({
        success: true,
        message: 'Logout successful',
        details: {
          sessionId: sessionId,
          username: username,
          logoutTime: new Date().toISOString()
        },
        note: 'Session destroyed and cookie cleared. Try accessing /profile now - it should return 401.'
      });
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Logout failed due to server error'
    });
  }
});

/**
 * GET /auth/status
 * Kiểm tra trạng thái đăng nhập hiện tại
 */
router.get('/status', (req, res) => {
  res.json({
    isLoggedIn: !!(req.session && req.session.userId),
    session: {
      exists: !!req.session,
      sessionId: req.sessionID,
      userId: req.session?.userId || null,
      username: req.session?.username || null,
      loginTime: req.session?.loginTime || null
    },
    cookies: {
      sessionCookie: req.cookies['connect.sid'] || null,
      allCookies: req.cookies
    }
  });
});

module.exports = router;
