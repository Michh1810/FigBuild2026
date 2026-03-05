import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { projectId } from '/utils/supabase/info';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { DialogDescription } from '../components/ui/dialog';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { toast } from 'sonner';
import { ArrowLeft, UserPlus, Trash2, Users } from 'lucide-react';

interface FamilyMember {
  id: string;
  name: string;
  email: string;
}

export function FamilySettings() {
  const navigate = useNavigate();
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');

  useEffect(() => {
    loadFamilyMembers();
  }, []);

  const loadFamilyMembers = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-2b99b95e/family`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await response.json();
      setFamilyMembers(data.members || []);
    } catch (error) {
      console.error('Failed to load family members:', error);
      toast.error('Failed to load family members');
    } finally {
      setLoading(false);
    }
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('access_token');

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-2b99b95e/family/invite`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ email: inviteEmail }),
        }
      );

      if (!response.ok) throw new Error('Failed to invite member');

      toast.success('Family member invited!');
      setDialogOpen(false);
      setInviteEmail('');
      loadFamilyMembers();
    } catch (error) {
      console.error('Failed to invite member:', error);
      toast.error('Failed to invite member. Make sure they have an account.');
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    const token = localStorage.getItem('access_token');

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-2b99b95e/family/${memberId}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) throw new Error('Failed to remove member');

      toast.success('Family member removed');
      loadFamilyMembers();
    } catch (error) {
      console.error('Failed to remove member:', error);
      toast.error('Failed to remove member');
    }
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
      <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Family Members</h1>
          <p className="text-lg text-gray-600">Manage who you share your location with</p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="h-14 text-lg mb-6 w-full sm:w-auto">
              <UserPlus className="w-6 h-6 mr-2" />
              Invite Family Member
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-2xl">Invite Family Member</DialogTitle>
              <DialogDescription className="text-sm text-gray-500">
                Enter the email address of the family member you want to invite.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleInviteMember} className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="email" className="text-lg">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  required
                  className="h-12 text-base"
                  placeholder="family@example.com"
                />
                <p className="text-sm text-gray-600">
                  They must already have a Far from Home account
                </p>
              </div>
              <Button type="submit" className="w-full h-12 text-base">
                Send Invitation
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {familyMembers.length === 0 ? (
          <Card className="p-12 text-center">
            <Users className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-2xl font-semibold mb-2">No family members yet</h3>
            <p className="text-lg text-gray-600 mb-6">
              Invite your family members to start sharing locations
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {familyMembers.map((member) => (
              <Card key={member.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Avatar className="w-14 h-14 text-xl">
                        <AvatarFallback className="bg-blue-500 text-white">
                          {member.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="text-xl font-semibold">{member.name}</h3>
                        <p className="text-base text-gray-600">{member.email}</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="lg"
                      onClick={() => handleRemoveMember(member.id)}
                      className="h-12"
                    >
                      <Trash2 className="w-5 h-5 text-red-500" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Card className="mt-8 bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-xl">How Family Sharing Works</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-base text-gray-700">
            <p>• Family members can see your current location name (e.g., "Home", "School")</p>
            <p>• They can see the weather at your location</p>
            <p>• Your exact address is not shared - only the location name you choose</p>
            <p>• You can update your current location anytime from the Locations page</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}