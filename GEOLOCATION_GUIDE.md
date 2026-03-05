# Geolocation Testing Guide

## Overview
The app now uses your phone's GPS to automatically detect which designated location you're at. This makes it perfect for testing location changes by simply walking around!

## How It Works

### 1. **Automatic GPS Tracking**
- When you open the app, it automatically requests permission to access your location
- Your GPS position updates continuously in real-time as you move
- The app calculates your distance to each saved location

### 2. **3 Designated Locations**
When you first visit the Locations page, the app automatically creates 3 test locations:
- **Home** - Set at your current GPS position when initialized
- **Work** - About 30 meters north of your starting position
- **School** - About 40 meters southwest of your starting position

These locations are placed very close together (30-50 meters apart) so you can easily test by walking short distances!

### 3. **Automatic Location Detection**
- **Proximity Threshold**: 50 meters
- When you're within 50 meters of a location, it automatically becomes your "current location"
- Your family members will see this location update on their dashboard
- You'll get a notification: "Near [Location Name] (Xm away)"

### 4. **Real-Time Distance Display**
- Each location card shows your current distance to that location
- Updates continuously as you move
- Example: "35m away" or "1.2km away"

## Testing Instructions

### On Your Phone:
1. **Allow Location Access**: When prompted, click "Allow" for location permissions
2. **Wait for GPS Lock**: You'll see "GPS Active" with your coordinates
3. **Auto-Initialize**: 3 test locations will be created automatically around you
4. **Start Walking**: Walk 30-50 meters in any direction
5. **Watch It Update**: Your current location will automatically change when you get close to another designated location

### Desktop Browser Testing:
Some browsers support GPS on desktop, but it's less accurate. For best results:
- Use Chrome or Firefox
- Enable location services in browser settings
- The browser may use WiFi triangulation instead of real GPS

## Customization Options

### Adjust Proximity Threshold
In `/src/app/pages/LocationSetup.tsx`, line 148:
```typescript
const PROXIMITY_THRESHOLD = 50; // Change this value (in meters)
```
- **10 meters**: Very sensitive, good for testing in small areas
- **50 meters**: Default, good balance for testing
- **100 meters**: Less sensitive, better for real-world use

### Create Custom Locations
Use the "Add New Location" button:
1. Click "Add New Location"
2. Enter a name and address
3. Click "Use Current" to capture your current GPS position
4. Save the location

Now walk to that spot and the app will detect it!

## How Distance is Calculated

The app uses the **Haversine formula** to calculate the great-circle distance between two GPS coordinates:
- Accounts for Earth's curvature
- Accurate for any distance
- Returns distance in meters

## Features

✅ **Continuous GPS tracking** using `navigator.geolocation.watchPosition()`
✅ **High accuracy mode** enabled for best results
✅ **Auto-update every 5 seconds** as you move
✅ **Real-time distance calculation** to all locations
✅ **Automatic current location switching** when within proximity
✅ **Visual feedback** showing distances and GPS coordinates
✅ **Elder-friendly** - requires no manual location updates!

## Privacy Note

- GPS data is only used locally in your browser to calculate distances
- Only the NAME of your current location is shared with family (e.g., "Home")
- Your precise GPS coordinates are NOT shared with family members
- This preserves privacy while keeping families connected!

## Troubleshooting

### "Geolocation not supported"
- Try a different browser (Chrome/Firefox recommended)
- Check that you're using HTTPS (required for geolocation)

### "Location permission denied"
- Go to browser settings → Site Settings → Location
- Allow location access for this site
- Refresh the page

### Location not updating
- Make sure you're actually moving 30+ meters
- GPS accuracy can vary (5-50m depending on conditions)
- Try going outside for better GPS signal
- Check that "High Accuracy" mode is enabled in phone settings

### Distances seem wrong
- GPS can take 30-60 seconds to get an accurate lock
- Accuracy improves outdoors vs indoors
- Tall buildings can interfere with GPS signals

## For Production Use

For real-world deployment, you'd want to:
1. Increase proximity threshold to 100-200 meters
2. Space locations farther apart (different neighborhoods/cities)
3. Add a manual override button in case GPS is inaccurate
4. Integrate with reverse geocoding API to show city/neighborhood names
5. Add battery optimization (reduce update frequency when stationary)
