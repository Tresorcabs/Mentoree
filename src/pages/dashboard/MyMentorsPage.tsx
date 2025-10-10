import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import {
  User,
  MessageSquare,
  Calendar,
  Clock,
  Star,
  MapPin,
  Award,
  CheckCircle,
  Phone,
  Mail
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

interface Mentor {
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
  expertise: string[];
  years_of_experience: number;
  average_rating: number | any[];
  total_reviews: number;
  location: string;
  hourly_rate: number;
  linked_in_profile?: string;
  website?: string;
  availability?: string;
}

interface MentorshipRequest {
  id: number;
  mentor: Mentor;
  message: string;
  objectives: string;
  duration: string;
  status: 'accepted';
  created_at: string;
  updated_at: string;
}

const MyMentorsPage = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [mentors, setMentors] = useState<MentorshipRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // Redirect mentors to their appropriate page
  React.useEffect(() => {
    if (user && user.role === 'mentor') {
      navigate('/dashboard/my-mentees');
    }
  }, [user, navigate]);

  useEffect(() => {
    const fetchMyMentors = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/profiles/mentorship-requests/');
        // Ensure response.data is an array and filter only accepted requests
        const data = Array.isArray(response.data) ? response.data : [];
        console.log('Fetched mentorship requests:', data); // Debug log
        const acceptedRequests = data.filter(
          (request: MentorshipRequest) => request.status === 'accepted'
        );
        setMentors(acceptedRequests);
        console.log('Filtered accepted requests:', acceptedRequests); // Debug log
      } catch (error: any) {
        console.error('Error fetching mentors:', error);
        console.error('Response data:', error.response?.data); // Debug log
        toast({
          title: 'Erreur',
          description: 'Impossible de charger vos mentors.',
          variant: 'destructive',
        });
        setMentors([]); // Set empty array on error
      } finally {
        setLoading(false);
      }
    };

    fetchMyMentors();
  }, [toast]);

  const handleViewProfile = (mentorId: number) => {
    navigate(`/mentors/${mentorId}`);
  };

  const handleSendMessage = async (mentor: Mentor) => {
    try {
      // Get all conversations
      const conversations = await getConversations();

      // Find existing conversation with this mentor
      const existingConversation = conversations.find(conv =>
        conv.other_user.id === mentor.user.id
      );

      if (existingConversation) {
        // Navigate to messaging page with the existing conversation
        navigate('/dashboard/messages', {
          state: { selectedConversationId: existingConversation.id }
        });
      } else {
        // Create a new conversation
        const response = await axios.post('/messaging/conversations/', {
          other_user_id: mentor.user.id
        });

        // Navigate to messaging page with the new conversation
        navigate('/dashboard/messages', {
          state: { selectedConversationId: response.data.id }
        });

        toast({
          title: 'Conversation créée',
          description: `Vous pouvez maintenant discuter avec ${mentor.user.first_name}.`,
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

  const handleScheduleCall = (mentor: Mentor) => {
    // This would open a scheduling modal
    toast({
      title: 'Fonctionnalité à venir',
      description: 'La planification d\'appels sera bientôt disponible.',
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold">Mes Mentors</h2>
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
          <h2 className="text-3xl font-bold">Mes Mentors</h2>
          <p className="text-muted-foreground">
            Gérez vos relations de mentorat et communiquez avec vos mentors
          </p>
        </div>
        <Badge variant="secondary" className="px-3 py-1">
          {mentors.length} mentor{mentors.length !== 1 ? 's' : ''}
        </Badge>
      </div>

      {mentors.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center text-muted-foreground">
            <User className="mx-auto h-12 w-12 mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">Aucun mentor pour le moment</h3>
            <p className="text-sm mb-4">
              Vous n'avez pas encore de mentors acceptés. Envoyez des demandes de mentorat pour commencer !
            </p>
            <Button onClick={() => navigate('/mentors')}>
              Découvrir des mentors
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mentors.map((request) => (
            <Card key={request.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <img
                      src={request.mentor.user.profile_picture || '/default-avatar.png'}
                      alt={`${request.mentor.user.first_name} ${request.mentor.user.last_name}`}
                      className="w-16 h-16 rounded-full border-2 border-primary/20"
                    />
                    <div>
                      <h3 className="text-xl font-semibold">
                        {request.mentor.user.first_name} {request.mentor.user.last_name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {request.mentor.expertise?.slice(0, 2)[0]}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Star size={14} className="text-yellow-400 fill-current" />
                        <span className="text-sm">
                          {Array.isArray(request.mentor.average_rating)
                            ? (request.mentor.average_rating.length > 0 ? Number(request.mentor.average_rating[0]).toFixed(1) : '0.0')
                            : Number(request.mentor.average_rating).toFixed(1)
                          } ({request.mentor.total_reviews} avis)
                        </span>
                      </div>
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
                  <div className="flex items-center gap-2">
                    <MapPin size={14} className="text-muted-foreground" />
                    <span>{request.mentor.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={14} className="text-muted-foreground" />
                    <span>{request.mentor.years_of_experience} ans</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar size={14} className="text-muted-foreground" />
                    <span>{request.mentor.hourly_rate}€/h</span>
                  </div>
                  {request.mentor.availability && (
                    <div className="flex items-center gap-2">
                      <Award size={14} className="text-muted-foreground" />
                      <span>{request.mentor.availability}</span>
                    </div>
                  )}
                </div>

                {request.objectives && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="font-medium text-sm mb-2">Objectifs de mentorat:</h4>
                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {request.objectives}
                      </p>
                    </div>
                  </>
                )}

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Calendar size={12} />
                  <span>Mentorat commencé le {new Date(request.created_at).toLocaleDateString()}</span>
                </div>

                <Separator />

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleViewProfile(request.mentor.id)}
                    className="flex-1"
                  >
                    <User className="mr-1 h-3 w-3" />
                    Voir le profil
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleSendMessage(request.mentor)}
                    className="flex-1"
                  >
                    <MessageSquare className="mr-1 h-3 w-3" />
                    Message
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleScheduleCall(request.mentor)}
                    className="flex-1"
                  >
                    <Phone className="mr-1 h-3 w-3" />
                    Appeler
                  </Button>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={() => handleSendMessage(request.mentor)}
                  >
                    <Mail className="mr-1 h-3 w-3" />
                    Contacter
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Quick Stats */}
      {mentors.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">{mentors.length}</div>
              <div className="text-sm text-muted-foreground">Mentors actifs</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">
                {mentors.reduce((acc, mentor) => acc + mentor.mentor.total_reviews, 0)}
              </div>
              <div className="text-sm text-muted-foreground">Avis totaux</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">
                {mentors.reduce((acc, mentor) => acc + mentor.mentor.years_of_experience, 0)}
              </div>
              <div className="text-sm text-muted-foreground">Années d'expérience cumulées</div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default MyMentorsPage;