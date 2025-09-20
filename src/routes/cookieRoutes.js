const express = require('express');
const { optionalAuth } = require('../middlewares/authMiddleware');

const router = express.Router();

/**
 * GET /cookie/set
 * Thiết lập các cookie mẫu để minh họa chức năng cookie
 */
router.get('/set', optionalAuth, (req, res) => {
  try {
    const timestamp = new Date().toISOString();
    
    // Thiết lập các cookie khác nhau với các tùy chọn khác nhau
    res.cookie('test_cookie', 'Hello from Express!', {
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      httpOnly: false, // Có thể truy cập từ JavaScript
      secure: false, // Không yêu cầu HTTPS
      sameSite: 'lax'
    });

    res.cookie('user_preference', 'dark_mode', {
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      httpOnly: false,
      secure: false,
      sameSite: 'lax'
    });

    res.cookie('session_info', JSON.stringify({
      timestamp: timestamp,
      userAgent: req.get('User-Agent'),
      ip: req.ip || req.connection.remoteAddress
    }), {
      maxAge: 60 * 60 * 1000, // 1 hour
      httpOnly: true, // Không thể truy cập từ JavaScript
      secure: false,
      sameSite: 'strict'
    });

    // Cookie có thời hạn ngắn (5 phút)
    res.cookie('temp_data', 'This will expire in 5 minutes', {
      maxAge: 5 * 60 * 1000, // 5 minutes
      httpOnly: false,
      secure: false,
      sameSite: 'lax'
    });

    res.json({
      success: true,
      message: 'Cookies set successfully!',
      cookiesSet: [
        {
          name: 'test_cookie',
          value: 'Hello from Express!',
          maxAge: '24 hours',
          httpOnly: false,
          description: 'Basic test cookie accessible from JavaScript'
        },
        {
          name: 'user_preference',
          value: 'dark_mode',
          maxAge: '7 days',
          httpOnly: false,
          description: 'User preference cookie'
        },
        {
          name: 'session_info',
          value: 'JSON data with timestamp and user info',
          maxAge: '1 hour',
          httpOnly: true,
          description: 'Secure session info cookie (not accessible from JS)'
        },
        {
          name: 'temp_data',
          value: 'This will expire in 5 minutes',
          maxAge: '5 minutes',
          httpOnly: false,
          description: 'Temporary data cookie'
        }
      ],
      instructions: {
        checkCookies: 'Go to Postman > Cookies tab to see all cookies',
        testJavaScript: 'test_cookie and user_preference can be accessed via document.cookie',
        testHttpOnly: 'session_info cannot be accessed via JavaScript (httpOnly: true)',
        expiration: 'temp_data will expire in 5 minutes'
      },
      currentUser: req.user || null
    });

  } catch (error) {
    console.error('Set cookie error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to set cookies'
    });
  }
});

/**
 * GET /cookie/get
 * Lấy tất cả cookies hiện tại
 */
router.get('/get', optionalAuth, (req, res) => {
  try {
    const allCookies = req.cookies;
    const cookieNames = Object.keys(allCookies);
    
    res.json({
      success: true,
      message: 'Cookies retrieved successfully',
      totalCookies: cookieNames.length,
      cookies: allCookies,
      cookieDetails: cookieNames.map(name => ({
        name: name,
        value: allCookies[name],
        type: typeof allCookies[name],
        isJson: (() => {
          try {
            JSON.parse(allCookies[name]);
            return true;
          } catch {
            return false;
          }
        })()
      })),
      instructions: {
        note: 'These are the cookies that the server can read',
        sessionCookie: 'connect.sid is the session cookie (if logged in)',
        customCookies: 'Other cookies are custom cookies set by /cookie/set',
        javascriptAccess: 'Check browser console: document.cookie to see what JS can access'
      },
      currentUser: req.user || null,
      sessionInfo: {
        hasSession: !!(req.session && req.session.userId),
        sessionId: req.sessionID
      }
    });

  } catch (error) {
    console.error('Get cookie error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to retrieve cookies'
    });
  }
});

/**
 * GET /cookie/clear
 * Xóa tất cả custom cookies (không xóa session cookie)
 */
router.get('/clear', (req, res) => {
  try {
    const cookiesToClear = ['test_cookie', 'user_preference', 'session_info', 'temp_data'];
    
    // Xóa từng cookie bằng cách set maxAge = 0
    cookiesToClear.forEach(cookieName => {
      res.clearCookie(cookieName);
    });

    res.json({
      success: true,
      message: 'Custom cookies cleared successfully',
      clearedCookies: cookiesToClear,
      note: 'Session cookie (connect.sid) is preserved. Use /auth/logout to clear session.',
      instructions: {
        checkResult: 'Call /cookie/get to verify cookies are cleared',
        sessionPreserved: 'Session cookie remains if you are logged in'
      }
    });

  } catch (error) {
    console.error('Clear cookie error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to clear cookies'
    });
  }
});

/**
 * POST /cookie/set-custom
 * Thiết lập cookie tùy chỉnh từ request body
 */
router.post('/set-custom', (req, res) => {
  try {
    const { name, value, maxAge, httpOnly = false, secure = false, sameSite = 'lax' } = req.body;

    if (!name || value === undefined) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Cookie name and value are required'
      });
    }

    const cookieOptions = {
      maxAge: maxAge || 24 * 60 * 60 * 1000, // Default 24 hours
      httpOnly: httpOnly,
      secure: secure,
      sameSite: sameSite
    };

    res.cookie(name, value, cookieOptions);

    res.json({
      success: true,
      message: 'Custom cookie set successfully',
      cookie: {
        name: name,
        value: value,
        options: cookieOptions
      },
      instructions: {
        checkCookies: 'Go to Postman > Cookies tab to see the new cookie',
        testAccess: `Call /cookie/get to verify the cookie was set`
      }
    });

  } catch (error) {
    console.error('Set custom cookie error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to set custom cookie'
    });
  }
});

module.exports = router;
