# Far from Home - Setup Guide

## Getting Started

### 1. Create Your First Account

1. Click "Create Account" on the login page
2. Enter your name, email, and password (minimum 6 characters)
3. Click "Create Account"
4. You'll be redirected to the login page

### 2. Sign In

1. Enter your email and password
2. Click "Sign In"
3. You'll be taken to your dashboard

### 3. Add Your Locations

1. From the dashboard, click "Add Location" or go to "Manage Locations"
2. Add your first location:
   - **Name**: "Home" (or any name you prefer)
   - **Address**: "123 Main St, New York, NY" (or your actual address)
   - **Icon**: Choose the Home icon
3. Click "Add Location"
4. Click "Set as Current Location" to share this location with family

### 4. Invite Family Members

1. Have your family member create their own account first
2. Go to "Manage Family" from the dashboard
3. Click "Invite Family Member"
4. Enter their email address
5. They will be added to your family group

### 5. Send Voice Messages

1. Go to "Voice Messages"
2. Select a family member from the dropdown
3. Click "Start Recording"
4. Speak your message
5. Click "Stop Recording"
6. Click "Send Message"

## Testing the App (Multi-User)

To test the family features, you'll need multiple accounts:

1. **Create Account 1** (e.g., parent@example.com)
   - Add locations: Home, Work
   - Set Home as current location

2. **Create Account 2** (e.g., child@example.com)
   - Add locations: Home, School
   - Set School as current location

3. **Connect Accounts**
   - Login as Account 1
   - Go to Family Settings
   - Invite Account 2 using their email
   - Logout and login as Account 2
   - You should now see Account 1 in your family list

4. **View Each Other**
   - Both accounts should now see each other on the dashboard
   - Current locations and weather will be displayed

## Features Overview

### ✅ Elder-Friendly Design
- Large text (18-32px)
- Big buttons (48-56px height)
- Simple navigation
- Clear visual feedback
- High contrast colors

### ✅ Privacy-First
- Only location names are shared, not exact addresses
- You control what locations to add
- You control which location is "current"
- Easy to remove family members

### ✅ Weather Integration
- Mock weather data is shown (for prototype)
- In production, integrate with OpenWeatherMap API

### ✅ Voice Messages
- Record browser-based audio
- Currently stores metadata only (prototype)
- In production, integrate with Supabase Storage for actual audio files

## Troubleshooting

### "Email already registered" error
- This email has been used before
- Try logging in instead of signing up
- Or use a different email address

### "Invalid login credentials" error
- Check your email and password
- Make sure you created an account first
- Password is case-sensitive

### Can't add location
- Make sure you're logged in
- Check browser console for error details
- Try refreshing the page

### Family member not showing up
- Make sure they created an account first
- Make sure you entered their email correctly
- Both users should be logged out and back in

## Next Steps for Production

1. **Weather API**: Replace mock data with OpenWeatherMap
2. **Voice Storage**: Implement Supabase Storage for audio files
3. **AI Features**: Add the suggested AI enhancements
4. **Push Notifications**: Real-time updates when family changes location
5. **Mobile App**: Convert to React Native for iOS/Android
6. **Accessibility**: Add screen reader support and keyboard navigation
7. **Tutorial Mode**: Guided setup for first-time users

## Support

For issues or questions, check the browser console for error messages.
