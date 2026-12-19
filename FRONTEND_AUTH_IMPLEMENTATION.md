# Frontend Auth Implementation Guide

## ✅ New Features Implemented

### 1. **Refresh Token Endpoint** (`POST /auth/refresh-token`)

- Automatically refreshes JWT tokens before expiration
- Prevents "Session Expired" errors mid-session
- Handled transparently via axios interceptors

### 2. **Logout Endpoint** (`POST /auth/logout`)

- Properly clears session on server
- Logs activity for audit trail
- Cleans up client-side state

### 3. **Axios Interceptor** (Automatic)

- Automatically detects 401 responses
- Attempts token refresh automatically
- Retries failed requests with new token
- Falls back to login if refresh fails

---

## 📁 Files Modified

### Backend

- ✅ `backend/routes/auth.js` - Added `/refresh-token` and `/logout` endpoints

### Frontend

- ✅ `frontend/redux/authActions.js` - Added token refresh & logout functions
- ✅ `frontend/src/App.jsx` - Initialize axios interceptors on app load
- ✅ `frontend/src/components/globalComponents/Navbar.jsx` - Updated logout handler
- ✅ `frontend/src/hooks/useAuthToken.js` - New custom hook for auth management

---

## 🚀 Usage Examples

### 1. **Using the Custom Hook** (Recommended)

```javascript
import { useAuthToken } from "../hooks/useAuthToken";

export const MyComponent = () => {
  const { refreshToken, logout, isTokenExpiringSoon } = useAuthToken();

  const handleUserAction = async () => {
    // Check if token is expiring soon
    if (isTokenExpiringSoon()) {
      const newToken = await refreshToken();
      if (!newToken) return; // Not authenticated
    }

    // Proceed with your action
    // ...
  };

  return (
    <div>
      <button onClick={logout}>Logout</button>
    </div>
  );
};
```

### 2. **Automatic Refresh (No Action Needed)**

The axios interceptor automatically handles:

```javascript
// This will automatically refresh token if 401 is returned
const response = await axios.get("/api/protected-route");
```

### 3. **Manual Token Refresh**

```javascript
import { useDispatch } from "react-redux";
import { refreshToken } from "../redux/authActions";

const MyComponent = () => {
  const dispatch = useDispatch();

  const handleRefresh = async () => {
    const newToken = await refreshToken(dispatch);
    if (newToken) {
      console.log("Token refreshed:", newToken);
    } else {
      console.log("Refresh failed, user logged out");
    }
  };

  return <button onClick={handleRefresh}>Refresh Token</button>;
};
```

### 4. **Custom Logout**

```javascript
import { useDispatch } from "react-redux";
import { logout } from "../redux/authActions";
import { useNavigate } from "react-router-dom";

const LogoutButton = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout(dispatch);
    navigate("/"); // Redirect to home
  };

  return <button onClick={handleLogout}>Logout</button>;
};
```

---

## 🔐 Security Features

### 1. **Token Expiry Detection**

```javascript
const { isTokenExpiringSoon } = useAuthToken();

// Returns true if token expires in less than 1 hour
if (isTokenExpiringSoon()) {
  await refreshToken();
}
```

### 2. **Automatic Retry**

- Failed API calls with 401 status automatically:
  1. Attempt token refresh
  2. Retry request with new token
  3. Only log out if refresh fails

### 3. **Audit Logging**

- Backend logs all auth actions:
  - Refresh token requests
  - Logout events
  - Failed attempts

---

## ⚙️ Configuration

### axios Interceptor Setup

The interceptor is automatically initialized in `App.jsx`:

```javascript
useEffect(() => {
  setupAxiosInterceptors(dispatch);
}, [dispatch]);
```

No additional configuration needed!

---

## 🎯 Token Lifecycle

```
1. User logs in
   ↓
2. Receives JWT (expires in 7 days)
   ↓
3. Token stored in localStorage
   ↓
4. Request made to API
   ↓
5. Server returns 401 (token expired)
   ↓
6. Interceptor catches 401
   ↓
7. POST /auth/refresh-token called
   ↓
8. New token received
   ↓
9. Original request retried with new token
   ↓
10. User continues uninterrupted
```

---

## 🚨 Error Handling

### When Token Refresh Fails:

1. User is logged out
2. Redirected to login page
3. Toast notification: "Session expired. Please login again."
4. All localStorage cleared

### When Logout Fails:

1. Local state still cleared
2. Redirected to home
3. User is effectively logged out (even if server call failed)

---

## 📊 API Endpoints

### New Authentication Endpoints

#### POST `/auth/refresh-token`

Refresh the JWT access token

**Headers:**

```
Authorization: Bearer <current_token>
```

**Response:**

```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "token": "new_jwt_token"
}
```

#### POST `/auth/logout`

Logout the user

**Headers:**

```
Authorization: Bearer <token>
```

**Response:**

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## 🧪 Testing Token Refresh

### Test 1: Manual Token Expiry

```javascript
// Manually expire token for testing
localStorage.setItem("token", "expired.token.here");

// Try to make an API call
// Should trigger automatic refresh
// Or redirect to login
```

### Test 2: Intercept Refresh

```javascript
// In browser DevTools Network tab:
// 1. Make an API request
// 2. Server returns 401
// 3. Watch for POST /auth/refresh-token
// 4. Watch for retry of original request
```

---

## 📝 Component Examples

### Example: Protected Component with Auto-Refresh

```javascript
import { useEffect, useState } from "react";
import { useAuthToken } from "../hooks/useAuthToken";
import axios from "axios";

export const ProtectedComponent = () => {
  const { isTokenExpiringSoon, refreshToken } = useAuthToken();
  const [data, setData] = useState(null);

  useEffect(() => {
    const checkAndRefresh = async () => {
      if (isTokenExpiringSoon()) {
        await refreshToken();
      }
    };

    checkAndRefresh();
  }, [isTokenExpiringSoon, refreshToken]);

  const fetchData = async () => {
    try {
      const response = await axios.get("/api/data");
      setData(response.data);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    }
  };

  return (
    <div>
      <button onClick={fetchData}>Load Data</button>
      {data && <pre>{JSON.stringify(data, null, 2)}</pre>}
    </div>
  );
};
```

---

## 🔗 Integration Checklist

- ✅ Backend: `/auth/refresh-token` endpoint
- ✅ Backend: `/auth/logout` endpoint
- ✅ Frontend: `authActions.js` updated
- ✅ Frontend: `App.jsx` initializes interceptors
- ✅ Frontend: `Navbar.jsx` uses new logout
- ✅ Frontend: `useAuthToken.js` custom hook
- ⏳ Ready to use in all components!

---

## ❓ FAQ

**Q: Do I need to call refreshToken manually?**
A: No! The axios interceptor handles it automatically. You only need to call it manually if you want to check token expiry in advance.

**Q: What happens if token refresh fails?**
A: User is automatically logged out and redirected to login page.

**Q: Can I customize token expiry time?**
A: Yes, modify `expiresIn: "7d"` in `backend/routes/auth.js` for different expiry durations.

**Q: How do I know if user is logged out?**
A: Check Redux state: `useSelector(state => state.auth.token)` returns null when logged out.

**Q: What if backend is down during refresh?**
A: User is logged out and needs to login again (graceful degradation).

---

## 🎓 Best Practices

1. **Always use the custom hook** for cleaner code
2. **Don't manually call logout** in routes - let the interceptor handle it
3. **Check token expiry** before long-running operations
4. **Never expose token** in logs or error messages
5. **Clear localStorage** only through the logout action

---

**Last Updated:** January 26, 2026
**Status:** ✅ Production Ready
