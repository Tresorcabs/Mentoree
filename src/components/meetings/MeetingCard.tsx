import React from 'react';
import { Calendar, Clock, User, Video } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Meeting } from '@/api/meetings';

export interface MeetingCardProps {
  meeting: Meeting;
  onJoinCall?: (meeting: Meeting) => void;
}

export const MeetingCard: React.FC<MeetingCardProps> = ({
  meeting,
  onJoinCall,
}) => {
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

  const isUpcoming = new Date(meeting.scheduled_at) > new Date() && meeting.status === 'scheduled';
  const isInProgress = meeting.status === 'in_progress';
  const isCompleted = meeting.status === 'completed';

  return (
    <Card className="bg-card border-2 border-border rounded-xl p-6 transition-all duration-300 hover:border-primary/50 hover:shadow-lg">
      <CardContent className="p-0">
        <div className="flex items-center justify-between mb-4">
           <Badge variant={isUpcoming ? "default" : isInProgress ? "destructive" : "secondary"}>
             {isUpcoming ? "À venir" : isInProgress ? "En cours" : isCompleted ? "Terminé" : "Passé"}
           </Badge>
           {meeting.room_url && (
             <Badge variant="outline" className="text-green-600 border-green-600">
               Salle prête
             </Badge>
           )}
         </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <User size={16} />
            <span>Mentor: {meeting.mentor_name}</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <User size={16} />
            <span>Mentoré: {meeting.mentee_name}</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar size={16} />
            <span>{formatDate(meeting.scheduled_at)}</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock size={16} />
            <span>{formatTime(meeting.scheduled_at)}</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex gap-2 px-0 pt-4">
        {meeting.room_url && (isUpcoming || isInProgress) && (
          <Button
            className="flex-1"
            onClick={() => onJoinCall?.(meeting)}
          >
            <Video size={16} className="mr-2" />
            {isInProgress ? "Rejoindre l'appel en cours" : "Rejoindre l'appel"}
          </Button>
        )}
        {!meeting.room_url && isUpcoming && (
          <div className="flex-1 text-center text-sm text-muted-foreground py-2">
            Salle en préparation...
          </div>
        )}
        {isCompleted && (
          <div className="flex-1 text-center text-sm text-muted-foreground py-2">
            Rendez-vous terminé
          </div>
        )}
        {!isUpcoming && !isInProgress && !isCompleted && (
          <div className="flex-1 text-center text-sm text-muted-foreground py-2">
            Rendez-vous passé
          </div>
        )}
      </CardFooter>
    </Card>
  );
};