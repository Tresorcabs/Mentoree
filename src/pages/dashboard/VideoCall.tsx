import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Video, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { startMeeting, endMeeting } from '@/api/meetings';

const VideoCall: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);

  const roomUrl = searchParams.get('room_url');
  const meetingId = searchParams.get('meeting_id');

  useEffect(() => {
    if (!roomUrl) {
      toast({
        title: 'Erreur',
        description: 'URL de la salle manquante.',
        variant: 'destructive',
      });
      navigate('/dashboard');
      return;
    }

    // Start the meeting when joining
    const startMeetingAsync = async () => {
      if (meetingId) {
        try {
          await startMeeting(parseInt(meetingId));
        } catch (error) {
          console.error('Error starting meeting:', error);
        }
      }
    };

    startMeetingAsync();

    // Simulate loading the video call
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);

    // Handle page unload to end meeting
    const handleBeforeUnload = async () => {
      if (meetingId) {
        try {
          await endMeeting(parseInt(meetingId));
        } catch (error) {
          console.error('Error ending meeting:', error);
        }
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [roomUrl, meetingId, navigate, toast]);

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  const handleEndCall = async () => {
    if (meetingId) {
      try {
        await endMeeting(parseInt(meetingId));
        toast({
          title: 'Appel terminé',
          description: 'Votre enregistrement sera disponible dans quelques minutes.',
        });
      } catch (error) {
        console.error('Error ending meeting:', error);
      }
    }
    navigate('/dashboard');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <Video className="w-12 h-12 mx-auto mb-4 text-primary animate-pulse" />
            <h2 className="text-xl font-semibold mb-2">Connexion à l'appel...</h2>
            <p className="text-muted-foreground">
              Préparation de votre salle de visioconférence
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBackToDashboard}
              className="flex items-center gap-2"
            >
              <ArrowLeft size={16} />
              Retour au tableau de bord
            </Button>
            <div className="flex items-center gap-2">
              <Video size={20} className="text-primary" />
              <h1 className="text-lg font-semibold">Appel vidéo</h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users size={16} />
              <span>Rendez-vous #{meetingId}</span>
            </div>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleEndCall}
              className="flex items-center gap-2"
            >
              Terminer l'appel
            </Button>
          </div>
        </div>
      </div>

      {/* Video Call Iframe */}
      <div className="flex-1 p-4">
        <div className="max-w-7xl mx-auto">
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <iframe
                src={roomUrl!}
                allow="camera; microphone; fullscreen; display-capture"
                className="w-full h-[calc(100vh-200px)] border-0"
                title="Daily.co Video Call"
              />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer Info */}
      <div className="bg-card border-t border-border p-4">
        <div className="max-w-7xl mx-auto text-center text-sm text-muted-foreground">
          <p>
            Votre appel est enregistré automatiquement. L'enregistrement sera disponible
            dans quelques minutes après la fin de l'appel.
          </p>
        </div>
      </div>
    </div>
  );
};

export default VideoCall;