# Debug Guide - Far from Home App

## Recent Fixes (JWT Authentication)

### Problems Fixed:
1. ✅ **Invalid JWT Error** - Server now has detailed logging for token validation
2. ✅ **Multiple Supabase Instances** - Created singleton client in `/utils/supabase/client.ts`
3. ✅ **Better Error Messages** - All API calls now log detailed error information

### How Token Authentication Works:

```
1. User signs in → Supabase returns access_token
2. Token stored in localStorage
3. Token sent to server in Authorization header: "Bearer {token}"
4. Server validates token using supabaseAdmin.auth.getUser(token)
5. If valid, server processes request
6. If invalid (401), frontend redirects to login
```

### Check Token in Browser Console:

```javascript
// See your current token (first 20 characters)
localStorage.getItem('access_token')?.substring(0, 20)

// See your user ID
localStorage.getItem('user_id')
```

### Server Logging (Check Supabase Edge Function Logs):

The server now logs:
- ✅ "Verifying token (first 20 chars): ..."
- ✅ "Token verified successfully for user: {userId}"
- ❌ "Token verification error: {errorMessage}"
- ❌ "Auth verification failed: No authorization header"

### Testing Authentication:

1. **Sign up** → Creates user account
2. **Sign in** → Get access token
3. **Add location** → Should work now with proper token
4. **Check browser console** → See token being sent
5. **Check Supabase logs** → See server validation

## Common Issues & Solutions

### Issue: "Invalid JWT"

**Cause**: Token is expired, malformed, or not being sent correctly

**Solutions**:
1. Check browser console for token value
2. Try logging out and back in (refreshes token)
3. Check Supabase Edge Function logs for exact error
4. Verify `Authorization: Bearer {token}` header is being sent

### Issue: "Session expired. Please login again"

**Cause**: Your login session has timed out

**Solution**: This is normal - just login again

### Issue: Location won't add

**Debugging steps**:
1. Open browser console (F12)
2. Try adding a location
3. Look for these logs:
   - "Adding location with token: ..."
   - "Location creation error response: ..."
4. Copy the error details
5. Check Supabase Edge Function logs

### Issue: "email already registered"

**Cause**: This email has been used before

**Solutions**:
- Use "Sign In" instead of "Create Account"
- OR use a different email address

## How to Debug Any Issue

### 1. Browser Console (F12):
```
- Click F12 to open DevTools
- Go to "Console" tab
- Look for red errors
- Look for our custom logs starting with "Adding location..." etc.
```

### 2. Network Tab:
```
- Open DevTools → Network tab
- Try the action (e.g., add location)
- Click on the failed request
- Check "Headers" → see what was sent
- Check "Response" → see error details
```

### 3. Supabase Logs:
```
- Go to Supabase Dashboard
- Click "Edge Functions" → "server"
- Click "Logs"
- Look for token verification messages
```

## Testing Checklist

### ✅ Authentication Flow:
- [ ] Can create new account
- [ ] Can sign in with correct credentials
- [ ] Can't sign in with wrong credentials
- [ ] Can logout successfully
- [ ] Session persists on page reload

### ✅ Location Management:
- [ ] Can add new location
- [ ] Can view all locations
- [ ] Can set location as current
- [ ] Can delete location
- [ ] Current location badge shows

### ✅ Family Features:
- [ ] Can invite family member by email
- [ ] Family members appear on dashboard
- [ ] Can see family member's current location
- [ ] Mock weather displays correctly

### ✅ Voice Messages:
- [ ] Can record audio (browser asks permission)
- [ ] Can send message
- [ ] Message appears in list
- [ ] Can delete message

## Files Changed (Latest Fix)

1. `/utils/supabase/client.ts` - NEW: Singleton Supabase client
2. `/supabase/functions/server/index.tsx` - Enhanced token validation with logging
3. `/src/app/pages/Login.tsx` - Uses singleton client
4. `/src/app/pages/Dashboard.tsx` - Uses singleton client, better session check
5. `/src/app/pages/LocationSetup.tsx` - Enhanced error logging, session expiry handling

## Next Steps if Still Having Issues

If you're still seeing "Invalid JWT" errors:

1. **Clear everything and start fresh**:
   ```javascript
   // In browser console:
   localStorage.clear();
   // Then refresh page and create a new account
   ```

2. **Check Supabase Dashboard**:
   - Verify Edge Function is deployed
   - Check if there are any deployment errors
   - Verify environment variables are set

3. **Try different account**:
   - Use a completely new email address
   - Sign up fresh
   - Try adding a location

4. **Check server response**:
   - Open Network tab
   - Try adding location
   - Look at the actual error response body

## Contact Points

All error logs are now verbose and include context:
- ✅ Browser console shows token (first 20 chars)
- ✅ Server logs show validation results
- ✅ API errors include status code and message
- ✅ Session expiry triggers automatic logout

The app should work now! 🎉
