import React, { useState, useEffect } from 'react';
import { Star, MapPin, Clock } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/context/AuthContext';
import axios from '@/lib/axios';

export interface Mentor {
  id: number;
  user: {
    id: string;
    username: string;
    first_name: string;
    last_name: string;
    profile_picture: string;
    bio: string;
    city: string;
  };
  expertise: string[] | null;
  years_of_experience: number;
  average_rating: number | any[]; // Can be a number or an array from backend
  total_reviews: number;
  location: string;
  hourly_rate: number;
  is_featured: boolean;
  is_new: boolean;
  linked_in_profile?: string;
  website?: string;
  certifications?: string;
  availability?: string;
  languages?: string[];
  reviews?: Array<{
    id: number;
    rating: number;
    comment: string;
    created_at: string;
    mentee_name: string;
    mentee_picture: string;
  }>;
}

export interface MentorCardProps {
  mentor?: Mentor | null;
  onContact?: (mentorId: number) => void;
  onViewProfile?: (mentorId: number) => void;
  loading?: boolean;
}

export const MentorCard: React.FC<MentorCardProps> = ({
  mentor,
  onContact,
  onViewProfile,
  loading = false
}) => {
  const { user } = useAuth();
  const [hasActiveMentorship, setHasActiveMentorship] = useState(false);
  const [checkingMentorship, setCheckingMentorship] = useState(false);

  // Check for active mentorship with this mentor
  useEffect(() => {
    const checkActiveMentorship = async () => {
      if (!user || user.role !== 'mentee' || !mentor) return;

      try {
        setCheckingMentorship(true);
        // Check if there's an accepted mentorship request that hasn't been completed/cancelled
        const response = await axios.get('/profiles/mentorship-requests/', {
          params: {
            mentor: mentor.id,
            status: 'accepted'
          }
        });

        // If there are any accepted requests, the mentee has an active mentorship
        setHasActiveMentorship(response.data.length > 0);
      } catch (error) {
        console.error('Error checking mentorship status:', error);
        // Default to allowing request if check fails
        setHasActiveMentorship(false);
      } finally {
        setCheckingMentorship(false);
      }
    };

    checkActiveMentorship();
  }, [user, mentor?.id]);

  if (loading || !mentor) {
    return (
      <Card className="relative bg-card border-2 border-border rounded-xl p-6">
        <div className="flex items-start gap-4 mb-4">
          <Skeleton className="w-16 h-16 rounded-full" />
          <div className="flex-1">
            <Skeleton className="h-6 w-32 mb-2" />
            <Skeleton className="h-4 w-24" />
            <div className="flex items-center gap-1 mt-1">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-4 w-4" />
              ))}
            </div>
          </div>
          <Skeleton className="h-12 w-20" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <div className="flex gap-2">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-6 w-20" />
            ))}
          </div>
        </div>
      </Card>
    );
  }

  const fullName = `${mentor.user.first_name} ${mentor.user.last_name}`;

  // Check if user can send a mentorship request
  const canSendRequest = () => {
    if (!user) return false;

    // Mentor cannot send request to themselves
    if (user.role === 'mentor' && user.id === mentor.user.id) {
      return false;
    }

    // Mentee cannot send request if they already have active mentorship with this mentor
    if (user.role === 'mentee' && hasActiveMentorship) {
      return false;
    }

    return true;
  };

  const getRequestButtonText = () => {
    if (!user) return 'Se connecter';
    if (user.role === 'mentor' && user.id === mentor.user.id) return 'C\'est vous';
    if (user.role === 'mentee' && hasActiveMentorship) return 'Déjà mentoré';
    if (checkingMentorship) return 'Vérification...';
    return 'Envoyer une demande';
  };

  return (
    <Card className="relative bg-card border-2 border-border rounded-xl p-6 transition-all duration-300 hover:border-primary/50 hover:shadow-lg">
      {mentor.is_new && (
        <span className="absolute top-4 right-4 px-2 py-1 bg-green-500/10 text-green-500 text-xs rounded-full border border-green-500/20">
          Nouveau
        </span>
      )}
      {mentor.is_featured && (
        <span className="absolute top-4 right-4 px-2 py-1 bg-primary/10 text-primary text-xs rounded-full border border-primary/20">
          Top Mentor
        </span>
      )}
      
      <div className="flex items-start gap-4 mb-4">
        <div className="relative w-16 h-16 rounded-full overflow-hidden">
          <img
            src={mentor.user.profile_picture || '/default-avatar.png'}
            alt={fullName}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-foreground">{fullName}</h3>
          <p className="text-sm text-muted-foreground">
            {mentor.expertise && mentor.expertise.length > 0 ? mentor.expertise[0] : 'Non spécifié'}
          </p>
          <div className="flex items-center gap-1 mt-1">
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                size={14} 
                className={i < Math.floor(Array.isArray(mentor.average_rating)
                  ? (mentor.average_rating.length > 0 ? Number(mentor.average_rating[0]) : 0)
                  : Number(mentor.average_rating))
                  ? 'text-yellow-400 fill-current'
                  : 'text-muted-foreground'}
              />
            ))}
            <span className="text-xs text-muted-foreground ml-1">
              ({Array.isArray(mentor.average_rating)
                ? (mentor.average_rating.length > 0 ? Number(mentor.average_rating[0]).toFixed(1) : '0.0')
                : Number(mentor.average_rating).toFixed(1)
              }) • {mentor.total_reviews} avis
            </span>
          </div>
        </div>
        {/* <div className="text-right">
          <p className="text-sm font-medium text-foreground">{mentor.hourly_rate}€/h</p>
          <p className="text-xs text-muted-foreground">À partir de</p>
        </div> */}
      </div>

      <div className="flex items-center gap-4 mb-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <MapPin size={14} />
          <span>{mentor.user.city}</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock size={14} />
          <span>{mentor.years_of_experience} ans</span>
        </div>
      </div>

      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
        {mentor.user.bio}
      </p>

      <div className="flex flex-wrap gap-2 mb-4">
        {(mentor.expertise && mentor.expertise.length > 0 ? mentor.expertise.slice(0, 4) : []).map((skill, index) => (
          <span
            key={index}
            className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs border border-primary/20"
          >
            {skill}
          </span>
        ))}
      </div>

      <CardFooter className="flex gap-2 px-0 pt-4">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => onViewProfile?.(mentor.id)}
        >
          Voir le profil
        </Button>
        <Button
          className="flex-1"
          onClick={() => onContact?.(mentor.id)}
          disabled={!canSendRequest() || checkingMentorship}
        >
          {getRequestButtonText()}
        </Button>
      </CardFooter>
    </Card>
  );
};