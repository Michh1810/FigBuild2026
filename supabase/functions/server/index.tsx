import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Supabase client for admin operations
const supabaseAdmin = createClient(
  Deno.env.get('SUPABASE_URL') || '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '',
);

// Helper function to get authenticated Supabase client from request
function getAuthenticatedClient(authHeader: string | undefined) {
  if (!authHeader) {
    console.error('Auth verification failed: No authorization header');
    return { client: null, error: 'No authorization header' };
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    console.error('Auth verification failed: No token in header:', authHeader);
    return { client: null, error: 'No token provided' };
  }

  console.log('=== TOKEN VERIFICATION DEBUG ===');
  console.log('Token (first 20 chars):', token.substring(0, 20) + '...');
  console.log('Token length:', token.length);

  try {
    // Create a client with the user's access token
    // This is the proper way to handle auth in Supabase Edge Functions
    const client = createClient(
      Deno.env.get('SUPABASE_URL') || '',
      Deno.env.get('SUPABASE_ANON_KEY') || '',
      {
        global: {
          headers: {
            Authorization: authHeader,
          },
        },
      }
    );
    
    console.log('✅ Created authenticated Supabase client');
    return { client, error: null };
  } catch (error: any) {
    console.error('Client creation exception:', error.message);
    return { client: null, error: error.message };
  }
}

// Helper function to verify user from authenticated client
async function verifyUser(authHeader: string | undefined) {
  const { client, error: clientError } = getAuthenticatedClient(authHeader);
  
  if (clientError || !client) {
    return { user: null, error: clientError };
  }

  try {
    const { data: { user }, error } = await client.auth.getUser();
    
    if (error || !user) {
      console.error('Token verification error:', error?.message || 'No user returned');
      console.error('Error status:', error?.status);
      console.error('Full error object:', JSON.stringify(error, null, 2));
      return { user: null, error: error?.message || 'Invalid token' };
    }
    
    console.log('✅ Token verified successfully for user:', user.id);
    console.log('User email:', user.email);
    return { user, error: null };
  } catch (error: any) {
    console.error('Token verification exception:', error.message);
    console.error('Exception stack:', error.stack);
    return { user: null, error: error.message };
  }
}

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-2b99b95e/health", (c) => {
  return c.json({ status: "ok" });
});

// User Signup
app.post("/make-server-2b99b95e/signup", async (c) => {
  try {
    const { email, password, name } = await c.req.json();

    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.error('Signup error:', error);
      return c.json({ error: error.message }, 400);
    }

    // Store user profile in KV
    await kv.set(`user:${data.user.id}`, {
      id: data.user.id,
      email: data.user.email,
      name,
      familyId: null,
    });

    return c.json({ success: true, user: data.user });
  } catch (error: any) {
    console.error('Signup error:', error);
    return c.json({ error: error.message || 'Signup failed' }, 500);
  }
});

// Get user profile
app.get("/make-server-2b99b95e/profile", async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const { user, error } = await verifyUser(authHeader);
    
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const profile = await kv.get(`user:${user.id}`);
    return c.json(profile || { name: 'User' });
  } catch (error: any) {
    console.error('Profile fetch error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Get family members
app.get("/make-server-2b99b95e/family", async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const { user, error } = await verifyUser(authHeader);
    
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userProfile: any = await kv.get(`user:${user.id}`);
    const familyMembers: any[] = [];

    if (userProfile?.familyId) {
      const family: any = await kv.get(`family:${userProfile.familyId}`);
      if (family?.members) {
        for (const memberId of family.members) {
          if (memberId !== user.id) {
            const memberProfile: any = await kv.get(`user:${memberId}`);
            const currentLocationId = memberProfile?.currentLocationId;
            let currentLocation = null;

            if (currentLocationId) {
              currentLocation = await kv.get(`location:${currentLocationId}`);
              
              // Get weather for location
              if (currentLocation?.address) {
                try {
                  // Mock weather data for now (you can integrate real API later)
                  const mockWeather = {
                    temp: Math.floor(Math.random() * 20) + 15,
                    condition: ['Sunny', 'Cloudy', 'Partly Cloudy', 'Rainy'][Math.floor(Math.random() * 4)],
                  };
                  currentLocation.weather = mockWeather;
                } catch (e) {
                  console.error('Weather fetch failed:', e);
                }
              }
            }

            familyMembers.push({
              id: memberId,
              name: memberProfile?.name || 'Unknown',
              currentLocation,
              weather: currentLocation?.weather,
            });
          }
        }
      }
    }

    return c.json({ members: familyMembers });
  } catch (error: any) {
    console.error('Family fetch error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Invite family member
app.post("/make-server-2b99b95e/family/invite", async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const { user, error } = await verifyUser(authHeader);
    
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { email } = await c.req.json();

    // Find user by email
    const allUsers = await kv.getByPrefix('user:');
    const invitedUser: any = allUsers.find((u: any) => u.email === email);

    if (!invitedUser) {
      return c.json({ error: 'User not found' }, 404);
    }

    const userProfile: any = await kv.get(`user:${user.id}`);
    let familyId = userProfile?.familyId;

    // Create family if doesn't exist
    if (!familyId) {
      familyId = `family_${Date.now()}`;
      await kv.set(`family:${familyId}`, {
        id: familyId,
        members: [user.id],
        createdBy: user.id,
      });
      await kv.set(`user:${user.id}`, { ...userProfile, familyId });
    }

    // Add member to family
    const family: any = await kv.get(`family:${familyId}`);
    if (!family.members.includes(invitedUser.id)) {
      family.members.push(invitedUser.id);
      await kv.set(`family:${familyId}`, family);
      await kv.set(`user:${invitedUser.id}`, { ...invitedUser, familyId });
    }

    return c.json({ success: true });
  } catch (error: any) {
    console.error('Invite error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Remove family member
app.delete("/make-server-2b99b95e/family/:memberId", async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const { user, error } = await verifyUser(authHeader);
    
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const memberId = c.req.param('memberId');
    const userProfile: any = await kv.get(`user:${user.id}`);

    if (userProfile?.familyId) {
      const family: any = await kv.get(`family:${userProfile.familyId}`);
      family.members = family.members.filter((id: string) => id !== memberId);
      await kv.set(`family:${userProfile.familyId}`, family);

      const memberProfile: any = await kv.get(`user:${memberId}`);
      await kv.set(`user:${memberId}`, { ...memberProfile, familyId: null });
    }

    return c.json({ success: true });
  } catch (error: any) {
    console.error('Remove member error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Get user locations
app.get("/make-server-2b99b95e/locations", async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const { user, error } = await verifyUser(authHeader);
    
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const locations = await kv.getByPrefix(`location:${user.id}:`);
    return c.json({ locations: locations || [] });
  } catch (error: any) {
    console.error('Locations fetch error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Initialize default locations for user (called when user first accesses locations)
app.post("/make-server-2b99b95e/locations/init-defaults", async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const { user, error } = await verifyUser(authHeader);
    
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Check if user already has locations
    const existingLocations = await kv.getByPrefix(`location:${user.id}:`);
    if (existingLocations && existingLocations.length > 0) {
      return c.json({ message: 'Locations already initialized', locations: existingLocations });
    }

    // Get user's current position from request body
    const { currentLat, currentLng } = await c.req.json();

    // Create 3 designated locations around the user's current position
    // For testing: create locations very close to each other (within 100 meters)
    // Each location is offset by about 30-50 meters in different directions
    
    const defaultLocations = [
      {
        name: "Home",
        icon: "home",
        address: "Home Location",
        // Offset by ~30m north (0.0003 degrees latitude ≈ 30m)
        latitude: currentLat + 0.0003,
        longitude: currentLng,
      },
      {
        name: "Work",
        icon: "building",
        address: "Work Location",
        // Offset by ~30m east (0.0003 degrees longitude ≈ 30m at equator, less at higher latitudes)
        latitude: currentLat,
        longitude: currentLng + 0.0003,
      },
      {
        name: "School",
        icon: "school",
        address: "School Location",
        // Offset by ~40m southwest
        latitude: currentLat - 0.0004,
        longitude: currentLng - 0.0004,
      },
    ];

    const createdLocations = [];
    for (const loc of defaultLocations) {
      const locationId = `location:${user.id}:${Date.now()}_${loc.name}`;
      const location = {
        id: locationId,
        userId: user.id,
        name: loc.name,
        address: loc.address,
        icon: loc.icon,
        latitude: loc.latitude,
        longitude: loc.longitude,
        isCurrent: false,
      };
      await kv.set(locationId, location);
      createdLocations.push(location);
      
      // Small delay to ensure unique IDs
      await new Promise(resolve => setTimeout(resolve, 10));
    }

    return c.json({ success: true, locations: createdLocations });
  } catch (error: any) {
    console.error('Initialize default locations error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Create location
app.post("/make-server-2b99b95e/locations", async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const { user, error } = await verifyUser(authHeader);
    
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { name, address, icon, latitude, longitude } = await c.req.json();
    const locationId = `location:${user.id}:${Date.now()}`;

    const location = {
      id: locationId,
      userId: user.id,
      name,
      address,
      icon,
      latitude: latitude || null,
      longitude: longitude || null,
      isCurrent: false,
    };

    await kv.set(locationId, location);
    return c.json({ success: true, location });
  } catch (error: any) {
    console.error('Create location error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Set current location
app.post("/make-server-2b99b95e/locations/:locationId/set-current", async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const { user, error } = await verifyUser(authHeader);
    
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const locationId = c.req.param('locationId');

    // Unset all current locations
    const allLocations: any[] = await kv.getByPrefix(`location:${user.id}:`);
    for (const loc of allLocations) {
      if (loc.isCurrent) {
        await kv.set(loc.id, { ...loc, isCurrent: false });
      }
    }

    // Set new current location
    const location: any = await kv.get(locationId);
    await kv.set(locationId, { ...location, isCurrent: true });

    // Update user profile
    const userProfile: any = await kv.get(`user:${user.id}`);
    await kv.set(`user:${user.id}`, { ...userProfile, currentLocationId: locationId });

    return c.json({ success: true });
  } catch (error: any) {
    console.error('Set current location error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete location
app.delete("/make-server-2b99b95e/locations/:locationId", async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const { user, error } = await verifyUser(authHeader);
    
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const locationId = c.req.param('locationId');
    await kv.del(locationId);

    return c.json({ success: true });
  } catch (error: any) {
    console.error('Delete location error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Get voice messages
app.get("/make-server-2b99b95e/voice-messages", async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const { user, error } = await verifyUser(authHeader);
    
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Get messages sent to or from this user
    const allMessages = await kv.getByPrefix('voice-message:');
    const userMessages = allMessages.filter((msg: any) => 
      msg.fromUserId === user.id || msg.toUserId === user.id
    );

    return c.json({ messages: userMessages || [] });
  } catch (error: any) {
    console.error('Voice messages fetch error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Create voice message (simplified - no actual audio storage for prototype)
app.post("/make-server-2b99b95e/voice-messages", async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const { user, error } = await verifyUser(authHeader);
    
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // In a real app, you'd handle file upload here
    // For prototype, we'll just store metadata
    const formData = await c.req.formData();
    const toUserId = formData.get('toUserId') as string;
    const duration = parseInt(formData.get('duration') as string);

    const fromProfile: any = await kv.get(`user:${user.id}`);
    const toProfile: any = await kv.get(`user:${toUserId}`);

    const messageId = `voice-message:${Date.now()}`;
    const message = {
      id: messageId,
      fromUserId: user.id,
      fromUserName: fromProfile?.name || 'Unknown',
      toUserId,
      toUserName: toProfile?.name || 'Unknown',
      audioUrl: '#', // In real app, this would be Supabase Storage URL
      duration,
      timestamp: new Date().toISOString(),
    };

    await kv.set(messageId, message);
    return c.json({ success: true, message });
  } catch (error: any) {
    console.error('Create voice message error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete voice message
app.delete("/make-server-2b99b95e/voice-messages/:messageId", async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const { user, error } = await verifyUser(authHeader);
    
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const messageId = c.req.param('messageId');
    await kv.del(messageId);

    return c.json({ success: true });
  } catch (error: any) {
    console.error('Delete voice message error:', error);
    return c.json({ error: error.message }, 500);
  }
});

Deno.serve(app.fetch);