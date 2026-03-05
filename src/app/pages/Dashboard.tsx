import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { supabase } from '/utils/supabase/client';
import { projectId, publicAnonKey } from '/utils/supabase/info';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { toast } from 'sonner';
import {
  Home,
  School,
  Building,
  MapPin,
  Cloud,
  CloudRain,
  CloudSnow,
  Sun,
  Settings,
  LogOut,
  Plus,
  MessageCircle,
} from 'lucide-react';

interface Location {
  id: string;
  name: string;
  address: string;
  icon: string;
  isCurrent: boolean;
}

interface FamilyMember {
  id: string;
  name: string;
  currentLocation?: Location & { weather?: { temp: number; condition: string } };
  weather?: { temp: number; condition: string };
}

export function Dashboard() {
  const navigate = useNavigate();
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [myLocations, setMyLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');
  const [userId, setUserId] = useState('');

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Get the current session
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error || !session) {
          console.error('No valid session found:', error);
          toast.error('Please login to continue');
          navigate('/');
          return;
        }

        // Update token in localStorage if it's different (in case it was refreshed)
        if (session.access_token !== localStorage.getItem('access_token')) {
          console.log('Updating access token from session');
          localStorage.setItem('access_token', session.access_token);
        }
        
        setUserId(session.user.id);
        loadProfile(session.access_token);
        loadFamily(session.access_token);
      } catch (error) {
        console.error('Auth check failed:', error);
        navigate('/');
      }
    };

    checkAuth();
  }, [navigate]);

  const loadProfile = async (token: string) => {
    try {
      // Load user profile
      const profileRes = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-2b99b95e/profile`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const profileData = await profileRes.json();
      setUserName(profileData.name || 'User');
    } catch (error) {
      console.error('Failed to load profile data:', error);
      toast.error('Failed to load profile data');
    }
  };

  const loadFamily = async (token: string) => {
    try {
      // Load family members
      const familyRes = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-2b99b95e/family`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const familyData = await familyRes.json();
      setFamilyMembers(familyData.members || []);

      // Load my locations
      const locationsRes = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-2b99b95e/locations`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const locationsData = await locationsRes.json();
      setMyLocations(locationsData.locations || []);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_id');
    toast.success('Logged out successfully');
    navigate('/');
  };

  const getLocationIcon = (iconName: string) => {
    const icons: any = {
      home: Home,
      school: School,
      building: Building,
      map: MapPin,
    };
    const IconComponent = icons[iconName] || MapPin;
    return <IconComponent className="w-6 h-6" />;
  };

  const getWeatherIcon = (condition: string) => {
    if (condition.includes('rain')) return <CloudRain className="w-6 h-6" />;
    if (condition.includes('snow')) return <CloudSnow className="w-6 h-6" />;
    if (condition.includes('cloud')) return <Cloud className="w-6 h-6" />;
    return <Sun className="w-6 h-6" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <p className="text-2xl">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="bg-blue-500 w-12 h-12 rounded-full flex items-center justify-center">
                <Home className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Far from Home</h1>
                <p className="text-base text-gray-600">Welcome, {userName}</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="lg"
              onClick={handleLogout}
              className="h-12 text-base"
            >
              <LogOut className="w-5 h-5 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Family Members */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Family Members</h2>
            <Button
              size="lg"
              onClick={() => navigate('/family')}
              className="h-12 text-base"
            >
              <Settings className="w-5 h-5 mr-2" />
              Manage Family
            </Button>
          </div>

          {familyMembers.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-xl text-gray-600 mb-4">No family members yet</p>
              <Button size="lg" onClick={() => navigate('/family')} className="h-12 text-base">
                Add Family Members
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {familyMembers.map((member) => (
                <Card key={member.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-4">
                      <Avatar className="w-16 h-16 text-xl">
                        <AvatarFallback className="bg-blue-500 text-white">
                          {member.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-xl">{member.name}</CardTitle>
                        {member.currentLocation && (
                          <div className="flex items-center gap-2 text-gray-600 mt-1">
                            {getLocationIcon(member.currentLocation.icon)}
                            <span className="text-base">{member.currentLocation.name}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {member.weather && (
                      <div className="flex items-center gap-3 bg-blue-50 rounded-lg p-4">
                        {getWeatherIcon(member.weather.condition)}
                        <div>
                          <p className="text-2xl font-bold">{member.weather.temp}°C</p>
                          <p className="text-base text-gray-600">{member.weather.condition}</p>
                        </div>
                      </div>
                    )}
                    {!member.currentLocation && (
                      <p className="text-base text-gray-500 italic">Location not shared</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* My Locations */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">My Locations</h2>
            <Button
              size="lg"
              onClick={() => navigate('/locations')}
              className="h-12 text-base"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Location
            </Button>
          </div>

          {myLocations.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-xl text-gray-600 mb-4">No locations added yet</p>
              <Button size="lg" onClick={() => navigate('/locations')} className="h-12 text-base">
                Set Up Your Locations
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {myLocations.map((location) => (
                <Card
                  key={location.id}
                  className={`cursor-pointer hover:shadow-lg transition-all ${
                    location.isCurrent ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={() => navigate('/locations')}
                >
                  <CardContent className="p-6 text-center">
                    <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                      {getLocationIcon(location.icon)}
                    </div>
                    <h3 className="text-lg font-semibold mb-1">{location.name}</h3>
                    <p className="text-sm text-gray-600">{location.address}</p>
                    {location.isCurrent && (
                      <div className="mt-3">
                        <span className="inline-block bg-blue-500 text-white text-xs px-3 py-1 rounded-full">
                          Current Location
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => navigate('/messages')}
          >
            <CardContent className="p-8 flex items-center gap-6">
              <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center">
                <MessageCircle className="w-8 h-8 text-purple-600" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-1">Voice Messages</h3>
                <p className="text-base text-gray-600">Send a message to your family</p>
              </div>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => navigate('/locations')}
          >
            <CardContent className="p-8 flex items-center gap-6">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center">
                <MapPin className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-1">Manage Locations</h3>
                <p className="text-base text-gray-600">Update your shared locations</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}