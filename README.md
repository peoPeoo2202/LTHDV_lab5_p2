# Session & Cookie Demo - Node.js + Express

Ứng dụng demo để thử nghiệm chức năng **Session** và **Cookie** trong Node.js + Express.

## 🚀 Tính năng

- **Authentication**: Login/logout với session management
- **Session**: Lưu trữ thông tin user trong session
- **Cookie**: Thiết lập và quản lý cookies
- **Middleware**: Bảo vệ routes yêu cầu authentication
- **API Testing**: Collection Postman đầy đủ để test

## 📋 Yêu cầu hệ thống

- Node.js >= 18.0.0
- npm hoặc yarn

## 🛠️ Cài đặt và chạy

### 1. Clone và cài đặt dependencies

```bash
# Cài đặt dependencies
npm install
```

### 2. Cấu hình environment

```bash
# Copy file env mẫu
copy env.example .env

# Hoặc trên Linux/Mac
cp env.example .env
```

Chỉnh sửa file `.env`:
```env
SESSION_SECRET=your-super-secret-session-key-here
PORT=3000
NODE_ENV=development
```

### 3. Chạy ứng dụng

```bash
# Chạy với nodemon (development)
npm run dev

# Hoặc chạy trực tiếp
npm start
```

Server sẽ chạy tại: `http://localhost:3000`

## 📚 API Endpoints

### Authentication Routes (`/auth`)

| Method | Endpoint | Mô tả | Yêu cầu |
|--------|----------|-------|---------|
| POST | `/auth/login` | Đăng nhập | Body: `{username, password}` |
| GET | `/auth/profile` | Lấy thông tin profile | Session hợp lệ |
| GET | `/auth/logout` | Đăng xuất | Session hợp lệ |
| GET | `/auth/status` | Kiểm tra trạng thái đăng nhập | Không |

### Cookie Routes (`/cookie`)

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/cookie/set` | Thiết lập cookies mẫu |
| GET | `/cookie/get` | Lấy tất cả cookies |
| GET | `/cookie/clear` | Xóa custom cookies |
| POST | `/cookie/set-custom` | Thiết lập cookie tùy chỉnh |

### Root Endpoint

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/` | Thông tin API và trạng thái session |

## 👥 Tài khoản test

Ứng dụng có sẵn 3 tài khoản test:

| Username | Password | Email | Full Name |
|----------|----------|-------|-----------|
| admin | admin123 | admin@example.com | Administrator |
| user | user123 | user@example.com | Regular User |
| test | test123 | test@example.com | Test User |

## 🧪 Testing với Postman

### 1. Import Collection

1. Mở Postman
2. Click **Import**
3. Chọn file `postman/session-cookie-tests.postman_collection.json`
4. Collection sẽ được import với tất cả requests

### 2. Cách test Session

1. **Login**: Gửi POST request đến `/auth/login` với username/password
2. **Kiểm tra Cookies**: Vào tab **Cookies** trong Postman để thấy session cookie (`connect.sid`)
3. **Access Profile**: Gửi GET request đến `/auth/profile` - sẽ thành công vì có session
4. **Logout**: Gửi GET request đến `/auth/logout` để hủy session
5. **Test Again**: Thử lại `/auth/profile` - sẽ trả về 401 Unauthorized

### 3. Cách test Cookie

1. **Set Cookies**: Gửi GET request đến `/cookie/set` để tạo cookies mẫu
2. **Check Cookies**: Vào tab **Cookies** để thấy các cookies mới
3. **Get Cookies**: Gửi GET request đến `/cookie/get` để xem cookies từ phía server
4. **Clear Cookies**: Gửi GET request đến `/cookie/clear` để xóa custom cookies

### 4. Kiểm tra Cookies trong Postman

- **Tab Cookies**: Hiển thị tất cả cookies được gửi/nhận
- **Session Cookie**: `connect.sid` - cookie chứa session ID
- **Custom Cookies**: Các cookie được tạo bởi `/cookie/set`

## 🔍 Cách kiểm tra Session và Cookie

### Trong Postman

1. **Cookies Tab**: 
   - Xem tất cả cookies
   - Kiểm tra `connect.sid` (session cookie)
   - Xem các custom cookies

2. **Response Headers**:
   - `Set-Cookie`: Khi server gửi cookie mới
   - `Cookie`: Khi client gửi cookie lên server

3. **Response Body**:
   - Thông tin session trong response
   - Danh sách cookies từ phía server

### Trong Browser (nếu test qua browser)

1. **Developer Tools** → **Application** → **Cookies**
2. **Console**: `document.cookie` để xem cookies có thể truy cập từ JS
3. **Network Tab**: Xem cookies trong request/response headers

## 🏗️ Cấu trúc project

```
project-root/
├── package.json                 # Dependencies và scripts
├── env.example                 # File env mẫu
├── src/
│   ├── app.js                  # File chính của ứng dụng
│   ├── routes/
│   │   ├── authRoutes.js       # Routes cho authentication
│   │   └── cookieRoutes.js     # Routes cho cookie management
│   └── middlewares/
│       └── authMiddleware.js   # Middleware bảo vệ routes
├── postman/
│   └── session-cookie-tests.postman_collection.json
└── README.md                   # File này
```

## 🔧 Cấu hình Session

```javascript
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,        // true nếu dùng HTTPS
    httpOnly: true,       // Không cho phép JS truy cập
    maxAge: 24 * 60 * 60 * 1000  // 24 giờ
  }
}));
```

## 🍪 Cấu hình Cookie

```javascript
// Cookie cơ bản
res.cookie('name', 'value', {
  maxAge: 24 * 60 * 60 * 1000,  // 24 giờ
  httpOnly: false,               // Cho phép JS truy cập
  secure: false,                 // Không yêu cầu HTTPS
  sameSite: 'lax'               // CSRF protection
});
```

## 🐛 Troubleshooting

### Lỗi thường gặp

1. **Session không lưu được**:
   - Kiểm tra `SESSION_SECRET` trong `.env`
   - Đảm bảo `express-session` được cài đặt

2. **Cookie không được gửi**:
   - Kiểm tra domain và path
   - Đảm bảo `cookie-parser` được sử dụng

3. **401 Unauthorized**:
   - Kiểm tra session có tồn tại không
   - Đảm bảo đã login trước khi truy cập protected routes

### Debug

```javascript
// Log session info
console.log('Session:', req.session);
console.log('Session ID:', req.sessionID);
console.log('Cookies:', req.cookies);
```

## 📝 Ghi chú

- Session được lưu trong memory (không persistent)
- Restart server sẽ mất tất cả session
- Trong production nên dùng Redis hoặc database để lưu session
- Cookie `connect.sid` chứa session ID, không phải dữ liệu session

## 🎯 Mục tiêu học tập

Sau khi hoàn thành lab này, bạn sẽ hiểu:

1. **Session Management**: Cách tạo, lưu trữ và hủy session
2. **Cookie Handling**: Cách thiết lập và đọc cookies
3. **Middleware**: Cách tạo middleware bảo vệ routes
4. **Authentication Flow**: Login → Session → Protected Routes → Logout
5. **API Testing**: Cách test với Postman và kiểm tra cookies

---

**Tác giả**: Nguyen Quang Khai  
**Môn học**: Web Development  
**Lab**: Session & Cookie Demo
