import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { projectId } from '/utils/supabase/info';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';
import { ArrowLeft, Mic, Play, Pause, Trash2, Send } from 'lucide-react';

interface VoiceMessage {
  id: string;
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  toUserName: string;
  audioUrl: string;
  duration: number;
  timestamp: string;
}

interface FamilyMember {
  id: string;
  name: string;
}

export function VoiceMessages() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<VoiceMessage[]>([]);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [selectedRecipient, setSelectedRecipient] = useState<string>('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    loadData();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const loadData = async () => {
    const token = localStorage.getItem('access_token');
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

      // Load messages
      const messagesRes = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-2b99b95e/voice-messages`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const messagesData = await messagesRes.json();
      setMessages(messagesData.messages || []);
    } catch (error) {
      console.error('Failed to load data:', error);
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      // Check if mediaDevices is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast.error('Microphone access is not supported in this browser');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setRecordedBlob(audioBlob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = window.setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (error: any) {
      console.error('Failed to start recording:', error);
      
      // Provide specific error messages
      if (error.name === 'NotAllowedError') {
        toast.error('Microphone access denied. Please allow microphone permissions in your browser settings.');
      } else if (error.name === 'NotFoundError') {
        toast.error('No microphone found. Please connect a microphone and try again.');
      } else if (error.name === 'NotReadableError') {
        toast.error('Microphone is already in use by another application.');
      } else {
        toast.error('Failed to access microphone. Please check your browser settings.');
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const cancelRecording = () => {
    stopRecording();
    setRecordedBlob(null);
    setRecordingTime(0);
  };

  const sendMessage = async () => {
    if (!recordedBlob || !selectedRecipient) {
      toast.error('Please select a recipient and record a message');
      return;
    }

    const token = localStorage.getItem('access_token');
    const formData = new FormData();
    formData.append('audio', recordedBlob, 'voice-message.webm');
    formData.append('toUserId', selectedRecipient);
    formData.append('duration', recordingTime.toString());

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-2b99b95e/voice-messages`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        }
      );

      if (!response.ok) throw new Error('Failed to send message');

      toast.success('Voice message sent!');
      setRecordedBlob(null);
      setRecordingTime(0);
      setSelectedRecipient('');
      loadData();
    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message');
    }
  };

  const playMessage = (messageId: string, audioUrl: string) => {
    if (playingMessageId === messageId) {
      audioRef.current?.pause();
      setPlayingMessageId(null);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      audioRef.current = new Audio(audioUrl);
      audioRef.current.play();
      setPlayingMessageId(messageId);
      audioRef.current.onended = () => setPlayingMessageId(null);
    }
  };

  const deleteMessage = async (messageId: string) => {
    const token = localStorage.getItem('access_token');
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-2b99b95e/voice-messages/${messageId}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) throw new Error('Failed to delete message');

      toast.success('Message deleted');
      loadData();
    } catch (error) {
      console.error('Failed to delete message:', error);
      toast.error('Failed to delete message');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Voice Messages</h1>
          <p className="text-lg text-gray-600">Send and receive voice messages with your family</p>
        </div>

        {/* Recording Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">Send a Voice Message</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <label className="text-lg font-medium">Send to:</label>
              <Select value={selectedRecipient} onValueChange={setSelectedRecipient}>
                <SelectTrigger className="h-12 text-base">
                  <SelectValue placeholder="Select a family member" />
                </SelectTrigger>
                <SelectContent>
                  {familyMembers.map((member) => (
                    <SelectItem key={member.id} value={member.id} className="text-base">
                      {member.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {recordedBlob ? (
              <div className="bg-green-50 rounded-lg p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-lg font-semibold text-green-700">Message Recorded!</p>
                    <p className="text-base text-green-600">Duration: {formatTime(recordingTime)}</p>
                  </div>
                  <Button variant="outline" onClick={cancelRecording} className="h-12">
                    <Trash2 className="w-5 h-5 mr-2" />
                    Discard
                  </Button>
                </div>
                <Button onClick={sendMessage} className="w-full h-14 text-lg" size="lg">
                  <Send className="w-6 h-6 mr-2" />
                  Send Message
                </Button>
              </div>
            ) : (
              <div className="text-center space-y-4">
                {isRecording ? (
                  <>
                    <div className="bg-red-50 rounded-lg p-6">
                      <div className="flex items-center justify-center gap-3 mb-3">
                        <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse" />
                        <span className="text-2xl font-bold text-red-600">
                          {formatTime(recordingTime)}
                        </span>
                      </div>
                      <p className="text-lg text-red-600">Recording in progress...</p>
                    </div>
                    <Button
                      onClick={stopRecording}
                      size="lg"
                      variant="destructive"
                      className="h-14 text-lg"
                    >
                      Stop Recording
                    </Button>
                  </>
                ) : (
                  <Button onClick={startRecording} size="lg" className="h-16 text-lg px-8">
                    <Mic className="w-7 h-7 mr-3" />
                    Start Recording
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Messages List */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Messages</h2>
          {messages.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-xl text-gray-600">No messages yet</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {messages.map((message) => (
                <Card key={message.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Avatar className="w-12 h-12">
                          <AvatarFallback className="bg-purple-500 text-white text-lg">
                            {message.fromUserName.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-lg font-semibold">
                            {message.fromUserName} → {message.toUserName}
                          </p>
                          <p className="text-base text-gray-600">
                            {formatTime(message.duration)} • {new Date(message.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="lg"
                          onClick={() => playMessage(message.id, message.audioUrl)}
                          className="h-12"
                        >
                          {playingMessageId === message.id ? (
                            <Pause className="w-5 h-5" />
                          ) : (
                            <Play className="w-5 h-5" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="lg"
                          onClick={() => deleteMessage(message.id)}
                          className="h-12"
                        >
                          <Trash2 className="w-5 h-5 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}