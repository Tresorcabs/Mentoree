import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { MeetingCard } from '@/components/meetings/MeetingCard';
import { ScheduleMeetingForm } from '@/components/meetings/ScheduleMeetingForm';
import type { Meeting } from '@/api/meetings';
import { getUserMeetings } from '@/api/meetings';
import { getMentors, getMentees } from '@/api/dataService';
import { useAuth } from '@/context/AuthContext';

interface UserOption {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
}

const MeetingsPage: React.FC = () => {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [mentors, setMentors] = useState<UserOption[]>([]);
  const [mentees, setMentees] = useState<UserOption[]>([]);
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const isMentor = user?.role === "mentor";

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // Fetch meetings, mentors, and mentees in parallel
        const [meetingsResponse, mentorsResponse, menteesResponse] = await Promise.all([
          getUserMeetings(),
          getMentors(),
          getMentees()
        ]);

        setMeetings(meetingsResponse);
        setMentors(mentorsResponse);
        setMentees(menteesResponse);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast({
          title: 'Erreur',
          description: 'Impossible de charger les données.',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [toast]);

  const handleJoinCall = (meeting: Meeting) => {
    if (meeting.room_url) {
      navigate(`/dashboard/video-call?room_url=${encodeURIComponent(meeting.room_url)}&meeting_id=${meeting.id}`);
    } else {
      toast({
        title: 'Erreur',
        description: 'La salle de réunion n\'est pas encore disponible.',
        variant: 'destructive',
      });
    }
  };

  const handleMeetingCreated = async (meeting: Meeting) => {
    setIsScheduleDialogOpen(false);
    toast({
      title: 'Succès',
      description: 'Le rendez-vous a été créé avec succès.',
    });

    // Refresh meetings list
    try {
      const updatedMeetings = await getUserMeetings();
      setMeetings(updatedMeetings);
    } catch (error) {
      console.error('Error refreshing meetings:', error);
    }
  };

  const upcomingMeetings = meetings.filter(meeting => new Date(meeting.scheduled_at) > new Date());
  const pastMeetings = meetings.filter(meeting => new Date(meeting.scheduled_at) <= new Date());

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Rendez-vous</h1>
          <p className="text-muted-foreground">Chargez vos sessions de mentorat...</p>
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {isMentor ? "Rendez-vous" : "Mes rendez-vous"}
          </h1>
          <p className="text-muted-foreground">
            {isMentor
              ? "Planifiez et gérez vos sessions de mentorat"
              : "Consultez vos rendez-vous programmés"
            }
          </p>
        </div>

        {isMentor && (
          <Dialog open={isScheduleDialogOpen} onOpenChange={setIsScheduleDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Planifier un rendez-vous
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Planifier un nouveau rendez-vous</DialogTitle>
              </DialogHeader>
              <ScheduleMeetingForm
                mentors={mentors}
                mentees={mentees}
                onMeetingCreated={handleMeetingCreated}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Upcoming Meetings */}
      {upcomingMeetings.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Rendez-vous à venir
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {upcomingMeetings.map(meeting => (
              <MeetingCard
                key={meeting.id}
                meeting={meeting}
                onJoinCall={handleJoinCall}
              />
            ))}
          </div>
        </div>
      )}

      {/* Past Meetings */}
      {pastMeetings.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Historique des rendez-vous</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {pastMeetings.map(meeting => (
              <MeetingCard
                key={meeting.id}
                meeting={meeting}
                onJoinCall={handleJoinCall}
              />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {meetings.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-64">
            <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Aucun rendez-vous</h3>
            <p className="text-muted-foreground text-center mb-4">
              Planifiez votre premier rendez-vous de mentorat pour commencer.
            </p>
            <Button onClick={() => setIsScheduleDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Planifier un rendez-vous
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MeetingsPage;