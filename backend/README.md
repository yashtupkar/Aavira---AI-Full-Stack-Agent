# Backend API Documentation - Auth Routes

**Base URL**: `http://localhost:5000/api/auth` (Verify port and prefix in your environment)

This document details the authentication endpoints. All responses are in JSON.

---

## 1. Google Login
**Description**: Authenticate a user via Google. If the user does not exist, a new account is created.
- **URL**: `/google-login`
- **Method**: `POST`
- **Auth Required**: No

### Input
```json
{
  "sub": "1234567890",           // Google Unique ID
  "name": "John Doe",
  "email": "john@example.com",
  "picture": "https://lh3.googleusercontent.com/..."
}
```

### Output (Success)
```json
{
  "message": "Login successful",
  "user": {
    "_id": "6761f...",
    "name": "John Doe",
    "email": "john@example.com",
    "avatar": "https://lh3.googleusercontent.com/...",
    "role": "user",
    "isAccountVerified": true,
    "subscription": "6761f..."
  },
  "token": "eyJhbGciOiJIUzI1..."
}
```

---

## 2. GitHub Login
**Description**: Finalize login with GitHub after receiving the OAuth callback code and exchanging it for a user ID on the frontend/backend exchange service.
- **URL**: `/github-login`
- **Method**: `POST`
- **Auth Required**: No

### Input
```json
{
  "userId": "6761f..." // The ID of the user in your database
}
```

### Output (Success)
```json
{
  "message": "Login successful",
  "user": {
    "_id": "6761f...",
    "email": "john@example.com",
    ...
  },
  "token": "eyJhbGciOiJIUzI1..."
}
```

---

## 3. GitHub Connection Status
**Description**: Check if the currently logged-in user has linked their GitHub account.
- **URL**: `/github/status`
- **Method**: `GET`
- **Auth Required**: **Yes** (Requires `Authorization: Bearer <token>`)

### Output
```json
{
  "isConnected": true,
  "githubUsername": "johndoe"
}
```

---

## 4. Sign Up (Local)
**Description**: Register a new user with email and password. Triggers an email with an OTP.
- **URL**: `/sign-up`
- **Method**: `POST`
- **Auth Required**: No

### Input
```json
{
  "email": "newuser@example.com",
  "password": "securePassword123"
}
```

### Output (Success - 201 Created)
```json
{
  "message": "User registered successfully. OTP sent to email.",
  "token": "eyJhbGciOiJIUzI1...",
  "user": {
    "_id": "6761f...",
    "email": "newuser@example.com",
    "isAccountVerified": false
  },
  "isNewUser": true
}
```

### Output (Error)
```json
{
  "error": "Email already exists."
}
```

---

## 5. Send Verification OTP
**Description**: Request a new OTP for account verification.
- **URL**: `/send-verification-otp`
- **Method**: `POST`
- **Auth Required**: No

### Input
```json
{
  "userId": "6761f..."
}
```

### Output
```json
{
  "success": true,
  "message": "Verification OTP Sent on Email."
}
```

---

## 6. Verify Account
**Description**: Verify the user's account using the OTP received in email.
- **URL**: `/verify-account`
- **Method**: `POST`
- **Auth Required**: No

### Input
```json
{
  "userId": "6761f...",
  "otp": "123456"
}
```

### Output
```json
{
  "success": true,
  "message": "Email Verified succesfully"
}
```

---

## 7. Sign In (Local)
**Description**: Login with email and password.
- **URL**: `/sign-in`
- **Method**: `POST`
- **Auth Required**: No

### Input
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Output (Success)
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1...",
  "userId": "6761f...",
  "firstLogin": false,
  "user": {
    "_id": "6761f...",
    "email": "john@example.com",
    "role": "user",
    "subscription": { ... }
  }
}
```

### Output (Error)
```json
{
  "error": "Invalid credentials"
}
```

---

## 8. Password Reset: Send OTP
**Description**: Request a password reset OTP.
- **URL**: `/send-reset-pass-otp`
- **Method**: `POST`
- **Auth Required**: No

### Input
```json
{
  "email": "john@example.com"
}
```

### Output
```json
{
  "success": true,
  "message": "Reset OTP Sent to your Email."
}
```

---

## 9. Password Reset: New Password
**Description**: Set a new password using the OTP.
- **URL**: `/reset-password`
- **Method**: `POST`
- **Auth Required**: No

### Input
```json
{
  "email": "john@example.com",
  "otp": "123456",
  "newPassword": "NewSecurePassword1!"
}
```

### Output
```json
{
  "success": true,
  "message": "Password has been reset succesfully."
}
```

---

## 10. Admin Sign In (Step 1)
**Description**: Admin login process. Verifies email is an admin and sends an OTP.
- **URL**: `/admin-signin`
- **Method**: `POST`
- **Auth Required**: No

### Input
```json
{
  "email": "admin@devplex.ai"
}
```

### Output
```json
{
  "success": true,
  "message": "OTP sent to admin email",
  "admin": {
    "_id": "6761f...",
    "email": "admin@devplex.ai",
    "role": "admin"
  }
}
```

---

## 11. Admin Verification (Step 2)
**Description**: Verify Admin OTP to complete login and receive token.
- **URL**: `/admin-verification`
- **Method**: `POST`
- **Auth Required**: No

### Input
```json
{
  "email": "admin@devplex.ai",
  "otp": "123456"
}
```

### Output
```json
{
  "success": true,
  "message": "Admin login successful",
  "token": "eyJhbGciOiJIUzI1...",
  "user": {
    "_id": "6761f...",
    "role": "admin"
  }
}
```

---

## 12. Get Current User (via Header)
**Description**: Fetch full user details using the User ID passed in headers.
- **URL**: `/user`
- **Method**: `GET`
- **Auth Required**: Custom (Requires `userid` header)

### Headers
```text
userid: 6761f...
```

### Output
```json
{
  "_id": "6761f...",
  "email": "john@example.com",
  "name": "John Doe",
  "subscription": { ... },
  ...
}
```

---

## 13. Get User Details (via Body)
**Description**: Fetch user details by passing ID in body (Alternative to header method).
- **URL**: `/user`
- **Method**: `POST`
- **Auth Required**: No (Public if you have the ID)

### Input
```json
{
  "userId": "6761f..."
}
```

### Output
```json
{
  "user": {
    "_id": "6761f...",
    "email": "john@example.com",
    ...
  }
}
```

---

## 14. Get User Profile by ID
**Description**: Fetch public user profile, subscription, and projects.
- **URL**: `/user/:id`
- **Method**: `GET`
- **Auth Required**: No

### Output
```json
{
  "_id": "6761f...",
  "name": "John Doe",
  "projects": [
    {
       "_id": "proj_1",
       "projectTitle": "My App",
       "collaborators": [...]
    }
  ],
  ...
}
```

---

## 15. Logout
**Description**: Log activity on the server. Client should delete the token locally.
- **URL**: `/logout`
- **Method**: `POST`

### Input
```json
{
  "user": {
    "_id": "6761f...",
    "email": "john@example.com"
  }
}
```

### Output
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```
