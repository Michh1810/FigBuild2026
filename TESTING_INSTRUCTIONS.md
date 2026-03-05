# Testing Instructions - Far from Home App

## ✅ Fixed Issues

1. **JWT Authentication** - Server now properly validates access tokens
2. **Session Management** - Dashboard checks for valid sessions
3. **Error Handling** - Better error messages for signup/login
4. **Dialog Warnings** - Fixed React ref warnings

## 🧪 How to Test the App

### Step 1: Create Your First Account

1. Open the app (you should see the login page)
2. Click "Create Account"
3. Fill in the form:
   - **Name**: "John Doe"
   - **Email**: "john@test.com" 
   - **Password**: "password123"
4. Click "Create Account"
5. You should see: "Account created! Please sign in."

### Step 2: Sign In

1. You'll be redirected to the login page
2. Enter the credentials you just created:
   - **Email**: "john@test.com"
   - **Password**: "password123"
3. Click "Sign In"
4. You should be redirected to the dashboard

### Step 3: Add a Location

1. From the dashboard, click "Add Location" or "Set Up Your Locations"
2. Click "Add New Location"
3. Fill in the form:
   - **Location Name**: "My Home"
   - **Address**: "123 Main Street, New York, NY"
   - **Icon**: Click the "Home" icon
4. Click "Add Location"
5. You should see a success message
6. Click "Set as Current Location" on the newly created location

### Step 4: Create a Second Account (for testing family features)

1. Click "Logout" in the top right
2. Click "Create Account" 
3. Create a different account:
   - **Name**: "Jane Doe"
   - **Email**: "jane@test.com"
   - **Password**: "password123"
4. Sign in with the new account
5. Add a location for this account too (e.g., "My Office" at "456 Work St")

### Step 5: Connect Family Members

1. While signed in as Jane, click "Manage Family"
2. Click "Invite Family Member"
3. Enter John's email: "john@test.com"
4. Click "Send Invitation"
5. You should now see John in your family list

### Step 6: Verify Family Connection

1. Logout and sign back in as John (john@test.com)
2. Go to the dashboard
3. You should now see Jane in your "Family Members" section
4. You should see her current location (My Office) and mock weather data

### Step 7: Test Voice Messages (Prototype)

1. Go to "Voice Messages" from the dashboard
2. Select a family member from the dropdown
3. Click "Start Recording" (browser will ask for microphone permission)
4. Grant microphone access
5. Speak a message
6. Click "Stop Recording"
7. Click "Send Message"
8. The message metadata will be saved (note: actual audio isn't stored in this prototype)

## 🐛 Troubleshooting

### "Invalid JWT" Error
- **Fixed!** The server now properly validates tokens
- If you still see this, try logging out and back in

### "Email already registered" Error
- This means you've already created an account with this email
- Try signing in instead, or use a different email

### "Invalid email or password" Error
- Double-check your email and password
- Passwords are case-sensitive
- Make sure you created an account first

### Location won't add
- Make sure you're logged in
- Check the browser console for detailed error messages
- Try refreshing the page

### Family member not appearing
- Make sure both accounts are created
- Make sure you entered the correct email
- Try logging out and back in on both accounts

## 📊 Expected Behavior

### ✅ What Works Now:

1. **User Authentication**
   - Sign up with email/password
   - Sign in with credentials
   - Session management
   - Logout functionality

2. **Location Management**
   - Add custom locations with names, addresses, and icons
   - Set current location
   - Delete locations
   - View all your locations

3. **Family Features**
   - Invite family members by email
   - View family members' current locations
   - See mock weather data for each location
   - Remove family members

4. **Voice Messages (Prototype)**
   - Record audio in browser
   - Send to specific family members
   - View message history
   - Play/pause controls (audio playback is placeholder)

### 🚧 Known Limitations (Expected for Prototype):

1. **Weather Data** - Currently using mock random data
   - In production: integrate OpenWeatherMap API

2. **Voice Messages** - Audio isn't actually stored
   - Metadata is saved (sender, recipient, duration, timestamp)
   - In production: use Supabase Storage for audio files

3. **Real-time Updates** - Manual refresh required
   - In production: add WebSocket or polling for live updates

4. **No Email Notifications** - Email server not configured
   - All users are auto-confirmed on signup

## 🎯 What to Test

Focus on testing these user flows:

1. ✅ **Account Creation & Login**
2. ✅ **Adding Multiple Locations**
3. ✅ **Switching Current Location**
4. ✅ **Inviting Family Members**
5. ✅ **Viewing Family Locations**
6. ✅ **Recording & Sending Voice Messages**
7. ✅ **Logout & Re-login**

## 📝 Notes

- Use different email addresses for testing multiple accounts
- All emails must be unique
- Passwords must be at least 6 characters
- You can use fake emails like test1@example.com, test2@example.com, etc.
- The app stores data in the Supabase KV store (persists between sessions)

Enjoy testing your "Far from Home" family connection app! 🏠❤️
