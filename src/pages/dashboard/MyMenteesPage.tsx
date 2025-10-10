import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  MessageSquare,
  Calendar,
  Clock,
  Star,
  MapPin,
  GraduationCap,
  CheckCircle,
  Phone,
  Mail,
  BookOpen,
  Target
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { Separator } from '@/components/ui/separator';
import axios from '@/lib/axios';
import { getConversations } from '@/api/messagingService';

interface Mentee {
  id: number;
  user: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    profile_picture: string;
    bio: string;
    email: string;
  };
  study_field?: string;
  current_level?: string;
  goals?: string;
  skills?: string;
  interests?: string[];
}

interface MentorshipRequest {
  id: number;
  mentee: Mentee;
  message: string;
  objectives: string;
  duration: string;
  status: 'accepted' | 'completed';
  created_at: string;
  updated_at: string;
}

const MyMenteesPage = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [mentees, setMentees] = useState<MentorshipRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // Redirect mentees to their appropriate page
  React.useEffect(() => {
    if (user && user.role !== 'mentor') {
      navigate('/dashboard/my-mentors');
    }
  }, [user, navigate]);

  useEffect(() => {
    const fetchMyMentees = async () => {
      try {
        setLoading(true);
        // Use the mentor_requests endpoint to get all mentorship requests for this mentor
        const response = await axios.get('/profiles/mentorship-requests/mentor_requests/');
        // Filter only accepted requests
        const acceptedRequests = response.data.filter(
          (request: MentorshipRequest) => request.status === 'accepted'
        );
        setMentees(acceptedRequests);
      } catch (error) {
        console.error('Error fetching mentees:', error);
        toast({
          title: 'Erreur',
          description: 'Impossible de charger vos mentorés.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchMyMentees();
  }, [toast]);

  const handleViewProfile = (menteeId: number) => {
    // Navigate to mentee profile page (this might need to be implemented)
    toast({
      title: 'Fonctionnalité à venir',
      description: 'Les profils des mentorés seront bientôt disponibles.',
    });
  };

  const handleSendMessage = async (mentee: Mentee) => {
    try {
      // Get all conversations
      const conversations = await getConversations();

      // Find existing conversation with this mentee
      const existingConversation = conversations.find(conv =>
        conv.other_user.id === mentee.user.id
      );

      if (existingConversation) {
        // Navigate to messaging page with the existing conversation
        navigate('/dashboard/messages', {
          state: { selectedConversationId: existingConversation.id }
        });
      } else {
        // Create a new conversation
        const response = await axios.post('/messaging/conversations/', {
          other_user_id: mentee.user.id
        });

        // Navigate to messaging page with the new conversation
        navigate('/dashboard/messages', {
          state: { selectedConversationId: response.data.id }
        });

        toast({
          title: 'Conversation créée',
          description: `Vous pouvez maintenant discuter avec ${mentee.user.first_name}.`,
        });
      }
    } catch (error) {
      console.error('Error handling message:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible d\'ouvrir la conversation.',
        variant: 'destructive',
      });
    }
  };

  const handleScheduleCall = (mentee: Mentee) => {
    // This would open a scheduling modal
    toast({
      title: 'Fonctionnalité à venir',
      description: 'La planification d\'appels sera bientôt disponible.',
    });
  };

  const handleMarkCompleted = async (requestId: number) => {
    try {
      await axios.post(`/profiles/mentorship-requests/${requestId}/update_status/`, {
        status: 'completed',
      });

      // Update local state
      setMentees(prevMentees =>
        prevMentees.map(mentee =>
          mentee.id === requestId ? { ...mentee, status: 'completed' } : mentee
        )
      );

      toast({
        title: 'Succès',
        description: 'Le mentorat a été marqué comme terminé.',
      });
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de marquer le mentorat comme terminé.',
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold">Mes Mentorés</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4 animate-pulse">
                  <div className="w-16 h-16 bg-muted rounded-full" />
                  <div className="space-y-2">
                    <div className="h-5 w-32 bg-muted rounded" />
                    <div className="h-4 w-24 bg-muted rounded" />
                  </div>
                </div>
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
          <h2 className="text-3xl font-bold">Mes Mentorés</h2>
          <p className="text-muted-foreground">
            Gérez vos relations de mentorat et suivez le progrès de vos mentorés
          </p>
        </div>
        <Badge variant="secondary" className="px-3 py-1">
          {mentees.length} mentoré{mentees.length !== 1 ? 's' : ''}
        </Badge>
      </div>

      {mentees.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center text-muted-foreground">
            <Users className="mx-auto h-12 w-12 mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">Aucun mentoré pour le moment</h3>
            <p className="text-sm mb-4">
              Vous n'avez pas encore de mentorés acceptés. Les demandes apparaîtront ici une fois acceptées.
            </p>
            <Button onClick={() => navigate('/dashboard/mentor-requests')}>
              Voir les demandes
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mentees.map((request) => (
            <Card key={request.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <img
                      src={request.mentee.user.profile_picture || '/default-avatar.png'}
                      alt={`${request.mentee.user.first_name} ${request.mentee.user.last_name}`}
                      className="w-16 h-16 rounded-full border-2 border-primary/20"
                    />
                    <div>
                      <h3 className="text-xl font-semibold">
                        {request.mentee.user.first_name} {request.mentee.user.last_name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        @{request.mentee.user.username}
                      </p>
                      {request.mentee.study_field && (
                        <p className="text-sm text-muted-foreground">
                          {request.mentee.study_field}
                        </p>
                      )}
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">
                    <CheckCircle className="mr-1 h-3 w-3" />
                    Actif
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  {request.mentee.current_level && (
                    <div className="flex items-center gap-2">
                      <GraduationCap size={14} className="text-muted-foreground" />
                      <span>{request.mentee.current_level}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Calendar size={14} className="text-muted-foreground" />
                    <span>Début: {new Date(request.created_at).toLocaleDateString()}</span>
                  </div>
                </div>

                {request.mentee.goals && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                        <Target size={14} />
                        Objectifs:
                      </h4>
                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {request.mentee.goals}
                      </p>
                    </div>
                  </>
                )}

                {request.objectives && (
                  <div>
                    <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                      <BookOpen size={14} />
                      Objectifs du mentorat:
                    </h4>
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {request.objectives}
                    </p>
                  </div>
                )}

                {request.mentee.interests && request.mentee.interests.length > 0 && (
                  <div>
                    <h4 className="font-medium text-sm mb-2">Centres d'intérêt:</h4>
                    <div className="flex flex-wrap gap-1">
                      {request.mentee.interests.slice(0, 3).map((interest, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {interest}
                        </Badge>
                      ))}
                      {request.mentee.interests.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{request.mentee.interests.length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>
                )}

                <Separator />

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleViewProfile(request.mentee.id)}
                    className="flex-1"
                  >
                    <Users className="mr-1 h-3 w-3" />
                    Voir le profil
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleSendMessage(request.mentee)}
                    className="flex-1"
                  >
                    <MessageSquare className="mr-1 h-3 w-3" />
                    Message
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleScheduleCall(request.mentee)}
                    className="flex-1"
                  >
                    <Phone className="mr-1 h-3 w-3" />
                    Appeler
                  </Button>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    onClick={() => handleMarkCompleted(request.id)}
                    className="flex-1"
                  >
                    <CheckCircle className="mr-1 h-3 w-3" />
                    Terminer le mentorat
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Quick Stats */}
      {mentees.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">{mentees.length}</div>
              <div className="text-sm text-muted-foreground">Mentorés actifs</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">
                {mentees.filter(m => new Date(m.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length}
              </div>
              <div className="text-sm text-muted-foreground">Nouveaux ce mois</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">
                {Math.round(mentees.reduce((acc, mentee) => {
                  const days = Math.floor((Date.now() - new Date(mentee.created_at).getTime()) / (1000 * 60 * 60 * 24));
                  return acc + days;
                }, 0) / mentees.length)}
              </div>
              <div className="text-sm text-muted-foreground">Jours moyens de mentorat</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">
                {mentees.filter(m => m.status === 'accepted').length}
              </div>
              <div className="text-sm text-muted-foreground">Mentorats actifs</div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default MyMenteesPage;