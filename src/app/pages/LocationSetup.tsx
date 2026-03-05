import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';
// Consolidated icon imports
import { Home, School, Building, ArrowLeft, MapPin, TreePine, Landmark, Heart, Star, Car, Bus, Bike, Coffee, ShoppingBag, Utensils, Music, Film, Book, Dumbbell } from 'lucide-react';

// Hardcoded simulated locations with lat/long
const SIMULATED_LOCATIONS = [
  {
    id: 'home',
    name: 'Home',
    latitude: 40.7128,
    longitude: -74.0060,
    icon: Home,
    color: 'bg-blue-500'
  },
  {
    id: 'school',
    name: 'School',
    latitude: 40.7580,
    longitude: -73.9855,
    icon: School,
    color: 'bg-green-500'
  },
  {
    id: 'office',
    name: 'Office',
    latitude: 40.7489,
    longitude: -73.9680,
    icon: Building,
    color: 'bg-purple-500'
  }
];

// Predefined icons for user locations
// ...existing code...

const USER_LOCATION_ICONS = [
  { label: 'Pin', value: 'MapPin', icon: MapPin },
  { label: 'Home', value: 'Home', icon: Home },
  { label: 'School', value: 'School', icon: School },
  { label: 'Office', value: 'Building', icon: Building },
  { label: 'Park', value: 'TreePine', icon: TreePine },
  { label: 'Landmark', value: 'Landmark', icon: Landmark },
  { label: 'Heart', value: 'Heart', icon: Heart },
  { label: 'Star', value: 'Star', icon: Star },
  { label: 'Car', value: 'Car', icon: Car },
  { label: 'Bus', value: 'Bus', icon: Bus },
  { label: 'Bike', value: 'Bike', icon: Bike },
  { label: 'Coffee', value: 'Coffee', icon: Coffee },
  { label: 'Shopping', value: 'ShoppingBag', icon: ShoppingBag },
  { label: 'Food', value: 'Utensils', icon: Utensils },
  { label: 'Music', value: 'Music', icon: Music },
  { label: 'Film', value: 'Film', icon: Film },
  { label: 'Book', value: 'Book', icon: Book },
  { label: 'Gym', value: 'Dumbbell', icon: Dumbbell },
];

const USER_LOCATION_COLOR = 'bg-orange-500';

// User interface
interface User {
  id: string;
  latitude: number;
  longitude: number;
}


export function LocationSetup() {
  const navigate = useNavigate();

  // User state - initialize with default position
  const [user, setUser] = useState<User>({
    id: 'user-1',
    latitude: 40.7128, // Starting at "Home"
    longitude: -74.0060
  });

  // User-added locations state
  const [userLocations, setUserLocations] = useState<any[]>([]);


  // Form state for new location
  const [newLocation, setNewLocation] = useState({
    name: '',
    latitude: '',
    longitude: '',
    icon: USER_LOCATION_ICONS[0].value
  });

  // Handle input changes

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewLocation((prev) => ({ ...prev, [name]: value }));
  };

  // Add new location

  const handleAddLocation = (e: React.FormEvent) => {
    e.preventDefault();
    const { name, latitude, longitude, icon } = newLocation;
    if (!name || !latitude || !longitude || !icon) {
      toast.error('Please fill in all fields');
      return;
    }
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    if (isNaN(lat) || isNaN(lng)) {
      toast.error('Latitude and longitude must be valid numbers');
      return;
    }
    const id = `user-location-${Date.now()}`;
    const iconObj = USER_LOCATION_ICONS.find(i => i.value === icon) || USER_LOCATION_ICONS[0];
    setUserLocations((prev) => [
      ...prev,
      {
        id,
        name,
        latitude: lat,
        longitude: lng,
        icon: iconObj.icon,
        color: USER_LOCATION_COLOR
      }
    ]);
    setNewLocation({ name: '', latitude: '', longitude: '', icon: USER_LOCATION_ICONS[0].value });
    toast.success('Location added!');
  };

  // Function to update user position
  const updateUserPosition = (userId: string, latitude: number, longitude: number) => {
    console.log(`Updating user ${userId} position to:`, { latitude, longitude });
    
    setUser(prevUser => {
      if (prevUser.id === userId) {
        return {
          ...prevUser,
          latitude,
          longitude
        };
      }
      return prevUser;
    });
    
    toast.success(`Position updated: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
  };

  // Use Geolocation API for testing/development
  useEffect(() => {
    if (navigator.geolocation) {
      console.log('🚀 Starting geolocation watch...');
      
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          console.log('📍 Geolocation update:', { lat, lng });
          console.log('   Accuracy:', position.coords.accuracy, 'meters');
          
          // Update user position when GPS coordinates change
          updateUserPosition(user.id, lat, lng);
        },
        (error) => {
          console.warn('❌ Geolocation error:', error.message);
          console.log('💡 To test: Open Chrome DevTools → ⋮ Menu → More tools → Sensors → Location');
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 5000
        }
      );

      // Cleanup on unmount
      return () => {
        console.log('🛑 Clearing geolocation watch');
        navigator.geolocation.clearWatch(watchId);
      };
    } else {
      console.warn('❌ Geolocation is not supported by this browser');
    }
  }, [user.id]);

  // Calculate distance between two points (in meters)
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  // Find which location the user is currently at (or closest to)
  const getCurrentLocation = () => {
    const allLocations = [...SIMULATED_LOCATIONS, ...userLocations];
    let closestLocation = allLocations[0];
    let minDistance = calculateDistance(
      user.latitude,
      user.longitude,
      allLocations[0].latitude,
      allLocations[0].longitude
    );

    allLocations.forEach(location => {
      const distance = calculateDistance(
        user.latitude,
        user.longitude,
        location.latitude,
        location.longitude
      );
      if (distance < minDistance) {
        minDistance = distance;
        closestLocation = location;
      }
    });

    return { location: closestLocation, distance: minDistance };
  };

  const { location: currentLocation, distance: distanceToLocation } = getCurrentLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="outline"
            size="lg"
            onClick={() => navigate('/dashboard')}
            className="h-12 text-base mb-4"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Dashboard
          </Button>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">GPS Location Testing</h1>
          <p className="text-lg text-gray-600">
            Testing real-time location tracking with simulated locations
          </p>
        </div>

        {/* User Position Card */}
        <Card className="mb-6 bg-white border-2 border-blue-500">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              Your Current Position
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">User ID:</p>
              <p className="text-lg font-mono font-semibold">{user.id}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-2">Latitude:</p>
                <p className="text-lg font-mono font-semibold">{user.latitude.toFixed(6)}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-2">Longitude:</p>
                <p className="text-lg font-mono font-semibold">{user.longitude.toFixed(6)}</p>
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <p className="text-sm text-gray-600 mb-2">Nearest Location:</p>
              <p className="text-xl font-bold text-blue-600">{currentLocation.name}</p>
              <p className="text-sm text-gray-600 mt-1">
                {distanceToLocation < 1000 
                  ? `${distanceToLocation.toFixed(0)}m away`
                  : `${(distanceToLocation / 1000).toFixed(2)}km away`
                }
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Map Visualization */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-2xl">Location Map</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative bg-gray-100 rounded-lg overflow-hidden border-2 border-gray-300" style={{ height: '600px' }}>
              {/* Map grid/background */}
              <div className="absolute inset-0 opacity-10">
                <div className="w-full h-full" style={{
                  backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)',
                  backgroundSize: '20px 20px'
                }} />
              </div>

              {/* Locations (Simulated + User) */}
              {[...SIMULATED_LOCATIONS, ...userLocations].map((location) => {
                // Map projection - centered and scaled to fit all locations
                const centerLat = 40.7354;
                const centerLng = -73.9870;
                const scale = 8000;
                const baseX = 400;
                const baseY = 300;

                const x = baseX + (location.longitude - centerLng) * scale;
                const y = baseY - (location.latitude - centerLat) * scale;

                return (
                  <div
                    key={location.id}
                    className="absolute"
                    style={{
                      left: `${x}px`,
                      top: `${y}px`,
                      transform: 'translate(-50%, -50%)'
                    }}
                  >
                    <div className={`${location.color} w-16 h-16 rounded-full flex items-center justify-center shadow-lg border-4 border-white`}>
                      <location.icon className="w-8 h-8 text-white" />
                    </div>
                    <p className="text-sm font-bold text-center mt-2 bg-white px-2 py-1 rounded shadow">
                      {location.name}
                    </p>
                  </div>
                );
              })}

              {/* User Dot: Only update when at a predefined location */}
              {(() => {
                const centerLat = 40.7354;
                const centerLng = -73.9870;
                const scale = 8000;
                const baseX = 400;
                const baseY = 300;

                // Check if user is at any location (predefined or user-added, exact match)
                const allLocations = [...SIMULATED_LOCATIONS, ...userLocations];
                const matchedLocation = allLocations.find(loc =>
                  user.latitude === loc.latitude && user.longitude === loc.longitude
                );

                if (!matchedLocation) return null;

                const userX = baseX + (user.longitude - centerLng) * scale;
                const userY = baseY - (user.latitude - centerLat) * scale;

                return (
                  <div
                    className="absolute transition-all duration-500 ease-out z-10"
                    style={{
                      left: `${userX}px`,
                      top: `${userY}px`,
                      transform: 'translate(-50%, -50%)'
                    }}
                  >
                    {/* Pulsing animation */}
                    <div className="absolute inset-0 w-8 h-8 bg-red-500 rounded-full animate-ping opacity-75" />
                    {/* User dot */}
                    <div className="relative w-8 h-8 bg-red-600 rounded-full border-4 border-white shadow-xl" />
                  </div>
                );
              })()}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-red-600 rounded-full border-2 border-white" />
                <span className="text-sm font-semibold">You</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-500 rounded-full border-2 border-white flex items-center justify-center">
                  <Home className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm">Home</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                  <School className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm">School</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Add New Location Form */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Add a New Location</h2>
          <form onSubmit={handleAddLocation} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                name="name"
                value={newLocation.name}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="e.g. Park"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Latitude</label>
              <input
                type="number"
                name="latitude"
                value={newLocation.latitude}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="e.g. 40.7306"
                step="any"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Longitude</label>
              <input
                type="number"
                name="longitude"
                value={newLocation.longitude}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="e.g. -73.9352"
                step="any"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Icon</label>
              <select
                name="icon"
                value={newLocation.icon}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white"
                required
              >
                {USER_LOCATION_ICONS.map((iconObj) => (
                  <option key={iconObj.value} value={iconObj.value}>
                    {iconObj.label}
                  </option>
                ))}
              </select>
              <div className="mt-2 flex flex-wrap gap-2">
                {USER_LOCATION_ICONS.map((iconObj) => (
                  <span key={iconObj.value} className={`inline-flex items-center justify-center w-8 h-8 rounded-full border ${newLocation.icon === iconObj.value ? 'border-orange-500 bg-orange-100' : 'border-gray-300 bg-gray-50'}`}>
                    <iconObj.icon className="w-5 h-5 text-orange-600" />
                  </span>
                ))}
              </div>
            </div>
            <div>
              <button
                type="submit"
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-4 rounded-lg shadow"
              >
                Add Location
              </button>
            </div>
          </form>
        </div>

        {/* All Locations List (Simulated + User) */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-4">All Locations</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[...SIMULATED_LOCATIONS, ...userLocations].map((location) => {
              const distance = calculateDistance(
                user.latitude,
                user.longitude,
                location.latitude,
                location.longitude
              );
              const isNear = distance < 100; // Within 100 meters

              return (
                <Card
                  key={location.id}
                  className={`${isNear ? 'ring-2 ring-green-500 bg-green-50' : ''}`}
                >
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                      <div className={`${location.color} w-12 h-12 rounded-full flex items-center justify-center`}>
                        <location.icon className="w-6 h-6 text-white" />
                      </div>
                      {location.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="text-sm">
                      <p className="text-gray-600">Latitude:</p>
                      <p className="font-mono">{location.latitude.toFixed(6)}</p>
                    </div>
                    <div className="text-sm">
                      <p className="text-gray-600">Longitude:</p>
                      <p className="font-mono">{location.longitude.toFixed(6)}</p>
                    </div>
                    <div className="text-sm">
                      <p className="text-gray-600">Distance:</p>
                      <p className="font-semibold text-blue-600">
                        {distance < 1000 
                          ? `${distance.toFixed(0)}m`
                          : `${(distance / 1000).toFixed(2)}km`
                        }
                      </p>
                    </div>
                    {isNear && (
                      <div className="bg-green-100 text-green-700 px-3 py-2 rounded-lg text-sm font-semibold text-center">
                        ✓ You are here!
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}