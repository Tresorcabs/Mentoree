import React, { useState, useEffect } from 'react';
import { Play, Download, Calendar, Clock, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { getUserMeetings, getMeetingRecordings, type Meeting, type Recording } from '@/api/meetings';
import { useAuth } from '@/context/AuthContext';

const RecordingsPage: React.FC = () => {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [recordings, setRecordings] = useState<{[meetingId: number]: Recording[]}>({});
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const meetingsData = await getUserMeetings();

        // Filter only completed meetings with recordings
        const completedMeetings = meetingsData.filter(meeting =>
          meeting.status === 'completed' && meeting.recording_url
        );

        setMeetings(completedMeetings);

        // Fetch recordings for each meeting
        const recordingsData: {[meetingId: number]: Recording[]} = {};
        for (const meeting of completedMeetings) {
          try {
            const meetingRecordings = await getMeetingRecordings(meeting.id);
            recordingsData[meeting.id] = meetingRecordings;
          } catch (error) {
            console.error(`Error fetching recordings for meeting ${meeting.id}:`, error);
            recordingsData[meeting.id] = [];
          }
        }

        setRecordings(recordingsData);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast({
          title: 'Erreur',
          description: 'Impossible de charger les enregistrements.',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [toast]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    }
    return `${minutes}m ${secs}s`;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Enregistrements</h1>
          <p className="text-muted-foreground">Chargez vos enregistrements de réunions...</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded mb-2"></div>
                <div className="h-4 bg-muted rounded w-3/4 mb-4"></div>
                <div className="h-8 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Enregistrements</h1>
        <p className="text-muted-foreground">
          Consultez les enregistrements de vos réunions terminées
        </p>
      </div>

      {meetings.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-64">
            <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Aucun enregistrement</h3>
            <p className="text-muted-foreground text-center">
              Les enregistrements de vos réunions apparaîtront ici une fois disponibles.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {meetings.map(meeting => (
            <Card key={meeting.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Réunion #{meeting.id}</CardTitle>
                  <Badge variant="secondary">Terminé</Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <User size={16} />
                    <span>Mentor: {meeting.mentor_name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <User size={16} />
                    <span>Mentoré: {meeting.mentee_name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar size={16} />
                    <span>{formatDate(meeting.scheduled_at)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock size={16} />
                    <span>{formatTime(meeting.scheduled_at)}</span>
                  </div>
                </div>

                {recordings[meeting.id] && recordings[meeting.id].length > 0 ? (
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Enregistrements disponibles:</h4>
                    {recordings[meeting.id].map((recording, index) => (
                      <div key={recording.id} className="flex items-center justify-between p-2 bg-muted rounded">
                        <div className="flex items-center gap-2">
                          <Play size={16} className="text-primary" />
                          <div>
                            <p className="text-sm font-medium">Enregistrement {index + 1}</p>
                            <p className="text-xs text-muted-foreground">
                              Durée: {formatDuration(recording.duration)}
                            </p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(recording.download_url, '_blank')}
                        >
                          <Download size={14} className="mr-1" />
                          Télécharger
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-sm text-muted-foreground py-4">
                    Aucun enregistrement disponible pour cette réunion.
                  </div>
                )}

                {meeting.recording_url && (
                  <div className="pt-2 border-t">
                    <Button
                      className="w-full"
                      variant="outline"
                      onClick={() => window.open(meeting.recording_url!, '_blank')}
                    >
                      <Play size={16} className="mr-2" />
                      Voir l'enregistrement principal
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecordingsPage;