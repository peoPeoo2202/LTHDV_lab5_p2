const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const cookieRoutes = require('./routes/cookieRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'fallback-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true if using HTTPS
    httpOnly: true, // Prevents client-side JavaScript from accessing the cookie
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Routes
app.use('/auth', authRoutes);
app.use('/cookie', cookieRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Session & Cookie Demo API',
    endpoints: {
      auth: {
        'POST /auth/login': 'Login with username/password',
        'GET /auth/profile': 'Get user profile (requires session)',
        'GET /auth/logout': 'Logout and destroy session'
      },
      cookie: {
        'GET /cookie/set': 'Set a test cookie',
        'GET /cookie/get': 'Get all cookies'
      }
    },
    session: {
      exists: !!req.session,
      userId: req.session?.userId || null
    }
  });
});

// Browser-friendly endpoints for testing
app.get('/test', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>Session & Cookie Test</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; background: #f5f5f5; }
            .container { max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            .section { margin: 20px 0; padding: 20px; border: 1px solid #ddd; border-radius: 5px; }
            .btn { display: inline-block; padding: 10px 20px; margin: 5px; background: #007bff; color: white; text-decoration: none; border-radius: 5px; }
            .btn:hover { background: #0056b3; }
            .btn-danger { background: #dc3545; }
            .btn-danger:hover { background: #c82333; }
            .btn-success { background: #28a745; }
            .btn-success:hover { background: #218838; }
            .status { padding: 10px; margin: 10px 0; border-radius: 5px; }
            .logged-in { background: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
            .logged-out { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
            .info { background: #d1ecf1; color: #0c5460; border: 1px solid #bee5eb; }
            .form-group { margin: 10px 0; }
            .form-group label { display: block; margin-bottom: 5px; font-weight: bold; }
            .form-group input { width: 200px; padding: 8px; border: 1px solid #ddd; border-radius: 3px; }
            .cookies { background: #f8f9fa; padding: 10px; border-radius: 3px; font-family: monospace; white-space: pre-wrap; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🍪 Session & Cookie Test Page</h1>
            
            <div class="section">
                <h2>📊 Current Status</h2>
                <div class="status ${req.session && req.session.userId ? 'logged-in' : 'logged-out'}">
                    <strong>Session Status:</strong> ${req.session && req.session.userId ? '✅ Logged In' : '❌ Not Logged In'}<br>
                    <strong>User ID:</strong> ${req.session?.userId || 'None'}<br>
                    <strong>Username:</strong> ${req.session?.username || 'None'}<br>
                    <strong>Session ID:</strong> ${req.sessionID || 'None'}
                </div>
            </div>

            <div class="section">
                <h2>🔐 Authentication</h2>
                <div class="info">
                    <strong>Test Accounts:</strong><br>
                    • admin / admin123<br>
                    • user / user123<br>
                    • test / test123
                </div>
                
                <form action="/auth/login" method="POST" style="margin: 20px 0;">
                    <div class="form-group">
                        <label>Username:</label>
                        <input type="text" name="username" value="admin" required>
                    </div>
                    <div class="form-group">
                        <label>Password:</label>
                        <input type="password" name="password" value="admin123" required>
                    </div>
                    <button type="submit" class="btn btn-success">Login</button>
                </form>
                
                <a href="/auth/logout" class="btn btn-danger">Logout</a>
                <a href="/auth/profile" class="btn">View Profile</a>
                <a href="/auth/status" class="btn">Check Status</a>
            </div>

            <div class="section">
                <h2>🍪 Cookie Management</h2>
                <a href="/cookie/set" class="btn btn-success">Set Test Cookies</a>
                <a href="/cookie/get" class="btn">Get All Cookies</a>
                <a href="/cookie/clear" class="btn btn-danger">Clear Cookies</a>
                <a href="/cookie/set-custom" class="btn">Set Custom Cookie</a>
            </div>

            <div class="section">
                <h2>📋 Quick Actions</h2>
                <a href="/" class="btn">API Info</a>
                <a href="/test" class="btn">Refresh Page</a>
                <button onclick="showCookies()" class="btn">Show Browser Cookies</button>
            </div>

            <div class="section">
                <h2>🍪 Browser Cookies</h2>
                <div id="cookies" class="cookies">Click "Show Browser Cookies" to see cookies accessible by JavaScript</div>
            </div>
        </div>

        <script>
            function showCookies() {
                document.getElementById('cookies').textContent = document.cookie || 'No cookies accessible by JavaScript';
            }
            
            // Auto-refresh status every 5 seconds
            setTimeout(() => {
                location.reload();
            }, 5000);
        </script>
    </body>
    </html>
  `);
});

// Simple login form endpoint
app.get('/login-form', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>Login Form</title>
        <style>
            body { font-family: Arial, sans-serif; max-width: 400px; margin: 50px auto; padding: 20px; }
            .form-group { margin: 15px 0; }
            label { display: block; margin-bottom: 5px; font-weight: bold; }
            input { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px; }
            button { width: 100%; padding: 12px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer; }
            button:hover { background: #0056b3; }
            .info { background: #e7f3ff; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
        </style>
    </head>
    <body>
        <h2>🔐 Login</h2>
        <div class="info">
            <strong>Test Accounts:</strong><br>
            admin / admin123<br>
            user / user123<br>
            test / test123
        </div>
        <form action="/auth/login" method="POST">
            <div class="form-group">
                <label>Username:</label>
                <input type="text" name="username" value="admin" required>
            </div>
            <div class="form-group">
                <label>Password:</label>
                <input type="password" name="password" value="admin123" required>
            </div>
            <button type="submit">Login</button>
        </form>
        <p><a href="/test">← Back to Test Page</a></p>
    </body>
    </html>
  `);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: err.message
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    path: req.originalUrl
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 Session secret: ${process.env.SESSION_SECRET ? 'Set' : 'Using fallback'}`);
  console.log(`🍪 Cookie parser enabled`);
  console.log(`🔐 Session middleware configured`);
});

module.exports = app;
