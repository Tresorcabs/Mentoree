import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Star,
  MapPin,
  Clock,
  Briefcase,
  Globe,
  Award,
  Mail,
  Calendar,
  Languages,
  GraduationCap,
  Users,
  CheckCircle
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { MentorshipRequestModal } from '@/components/mentors/MentorshipRequestModal';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/context/AuthContext';
import axios from '@/lib/axios';
import type { Mentor } from '@/components/mentors/MentorCard';

interface MentorReview {
  id: number;
  rating: number;
  comment: string;
  created_at: string;
  mentee_name: string;
  mentee_picture: string;
}

const MentorProfile = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [mentor, setMentor] = useState<Mentor | null>(null);
  const [reviews, setReviews] = useState<MentorReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMentorshipRequestModal, setShowMentorshipRequestModal] = useState(false);
  const [hasActiveMentorship, setHasActiveMentorship] = useState(false);
  const [checkingMentorship, setCheckingMentorship] = useState(false);
  const { toast } = useToast();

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

  useEffect(() => {
    const fetchMentorDetails = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/profiles/mentors/${id}/`);
        setMentor(response.data);
        console.log("Mentor profile data " + response.data.user)
        setReviews(response.data.reviews || []);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching mentor details:', error);
        setLoading(false);
        navigate('/mentors');
      }
    };

    fetchMentorDetails();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Profile Header Skeleton */}
            <div className="lg:col-span-2">
              <div className="flex items-start gap-6 mb-8">
                <Skeleton className="w-32 h-32 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-8 w-64 mb-2" />
                  <Skeleton className="h-4 w-48 mb-4" />
                  <div className="flex gap-4">
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-6 w-32" />
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            </div>
            {/* Sidebar Skeleton */}
            <div className="lg:col-span-1">
              <Card>
                <CardContent className="space-y-4 p-6">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!mentor) {
    return null;
  }

  const fullName = `${mentor.user.first_name} ${mentor.user.last_name}`;
  console.log("data " + mentor.user)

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
    if (!user) return 'Se connecter pour demander';
    if (user.role === 'mentor' && user.id === mentor.user.id) return 'C\'est vous';
    if (user.role === 'mentee' && hasActiveMentorship) return 'Déjà en mentorat';
    if (checkingMentorship) return 'Vérification...';
    return 'Demander un mentorat';
  };
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Profile Header */}
            <div className="flex flex-col md:flex-row items-start gap-6 mb-8">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-primary/20">
                <img
                  src={mentor.user.profile_picture || '/default-avatar.png'}
                  alt={fullName}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
                  <div>
                    <h1 className="text-3xl font-bold text-foreground mb-1">{fullName}</h1>
                    <p className="text-xl text-muted-foreground mb-2">{mentor.expertise?.slice(0, 1)[0]}</p>
                  </div>
                  
                  {mentor.is_featured && (
                    <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 px-3 py-1.5">
                      <CheckCircle className="mr-1 h-4 w-4" /> Top Mentor
                    </Badge>
                  )}
                </div>
                
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <MapPin size={16} className="text-primary" />
                    <span>{mentor.user.city}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={16} className="text-primary" />
                    <span>{mentor.years_of_experience} ans d'expérience</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star size={16} className="text-yellow-400 fill-current" />
                    <span>
                      {Array.isArray(mentor.average_rating)
                        ? (mentor.average_rating.length > 0 ? Number(mentor.average_rating[0]).toFixed(1) : '0.0')
                        : Number(mentor.average_rating).toFixed(1)
                      } ({mentor.total_reviews} avis)
                    </span>
                  </div>
                  {mentor.availability && (
                    <div className="flex items-center gap-1">
                      <Calendar size={16} className="text-primary" />
                      <span>{mentor.availability}</span>
                    </div>
                  )}
                </div>
                
                <div className="flex flex-wrap gap-2 mb-2">
                  {mentor.expertise?.slice(0, 5).map((skill, index) => (
                    <Badge key={index} variant="secondary" className="px-3 py-1.5">
                      {skill}
                    </Badge>
                  ))}
                  {/* {mentor?.expertise?.length > 5 && (
                    <Badge variant="outline" className="px-3 py-1.5">
                      +{mentor?.expertise?.length - 5}
                    </Badge>
                  )} */}
                </div>
              </div>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="about" className="space-y-4">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="about">À propos</TabsTrigger>
                <TabsTrigger value="expertise">Expertise</TabsTrigger>
                <TabsTrigger value="experience">Expérience</TabsTrigger>
                <TabsTrigger value="reviews">Avis ({reviews.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="about" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Biographie</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground whitespace-pre-line">{mentor.user.bio}</p>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Informations professionnelles</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {mentor.linked_in_profile && (
                          <a
                            href={mentor.linked_in_profile}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-primary hover:underline"
                          >
                            <Briefcase size={16} />
                            <span>Profil LinkedIn</span>
                          </a>
                        )}
                        {mentor.website && (
                          <a
                            href={mentor.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-primary hover:underline"
                          >
                            <Globe size={16} />
                            <span>Site web personnel</span>
                          </a>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Langues parlées</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {mentor.languages && mentor.languages.length > 0 ? (
                        <div className="space-y-2">
                          {mentor.languages.map((language: string, index: number) => (
                            <div key={index} className="flex items-center gap-2">
                              <Languages size={16} className="text-primary" />
                              <span>{language}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted-foreground">Information non disponible</p>
                      )}
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Statistiques de mentorat</CardTitle>
                    <CardDescription>Performance et satisfaction des mentorés</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm font-medium">Taux de réussite</span>
                          <span className="text-sm font-medium">85%</span>
                        </div>
                        <Progress value={85} className="h-2" />
                        <p className="text-xs text-muted-foreground">
                          Pourcentage de mentorés ayant atteint leurs objectifs
                        </p>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm font-medium">Taux de complétion</span>
                          <span className="text-sm font-medium">92%</span>
                        </div>
                        <Progress value={92} className="h-2" />
                        <p className="text-xs text-muted-foreground">
                          Pourcentage de programmes de mentorat complétés
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="expertise">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Domaines d'expertise</CardTitle>
                      <CardDescription>Compétences principales</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {mentor.expertise?.map((skill, index) => (
                          <Badge
                            key={index}
                            variant="secondary"
                            className="px-3 py-1.5"
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {mentor.certifications && (
                    <Card>
                      <CardHeader>
                        <CardTitle>Certifications</CardTitle>
                        <CardDescription>Qualifications professionnelles</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {mentor.certifications.split('\n').map((cert, index) => (
                            <div key={index} className="flex items-center gap-2 p-2 rounded-md bg-secondary/50">
                              <Award size={18} className="text-primary" />
                              <span className="font-medium">{cert}</span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="experience">
                <Card>
                  <CardHeader>
                    <CardTitle>Expérience professionnelle</CardTitle>
                    <CardDescription>Parcours et réalisations</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5">
                          <Briefcase size={20} className="text-primary" />
                        </div>
                        <div>
                          <h4 className="font-semibold">Senior Developer</h4>
                          <p className="text-sm text-muted-foreground">Entreprise XYZ • 2020 - Présent</p>
                          <p className="mt-2">
                            Développement d'applications web et mobiles, gestion d'équipe, architecture logicielle.
                          </p>
                        </div>
                      </div>
                      
                      <Separator />
                      
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5">
                          <Briefcase size={20} className="text-primary" />
                        </div>
                        <div>
                          <h4 className="font-semibold">Developer</h4>
                          <p className="text-sm text-muted-foreground">Entreprise ABC • 2017 - 2020</p>
                          <p className="mt-2">
                            Développement frontend, intégration d'API, optimisation des performances.
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="pt-4">
                      <h3 className="text-lg font-semibold mb-3">Formation</h3>
                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5">
                            <GraduationCap size={20} className="text-primary" />
                          </div>
                          <div>
                            <h4 className="font-semibold">Master en Informatique</h4>
                            <p className="text-sm text-muted-foreground">Université XYZ • 2015 - 2017</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="reviews">
                <Card>
                  <CardHeader>
                    <CardTitle>Avis des mentorés</CardTitle>
                    <CardDescription>
                      {reviews.length > 0
                        ? `${reviews.length} avis de mentorés précédents`
                        : "Aucun avis pour le moment"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {reviews.length > 0 ? (
                      <div className="space-y-6">
                        {/* Rating summary */}
                        <div className="bg-secondary/30 rounded-lg p-4 mb-6">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                              <Star size={20} className="text-yellow-400 fill-current" />
                              <span className="text-2xl font-bold">
                                {Array.isArray(mentor.average_rating)
                                  ? (mentor.average_rating.length > 0 ? Number(mentor.average_rating[0]).toFixed(1) : '0.0')
                                  : Number(mentor.average_rating).toFixed(1)
                                }
                              </span>
                              <span className="text-muted-foreground">/ 5</span>
                            </div>
                            <div className="text-sm text-muted-foreground">
                              Basé sur {reviews.length} avis
                            </div>
                          </div>
                          
                          {/* Rating distribution - this would be dynamic in a real implementation */}
                          <div className="space-y-2">
                            {[5, 4, 3, 2, 1].map((rating) => (
                              <div key={rating} className="flex items-center gap-2">
                                <div className="w-8 text-sm text-right">{rating}</div>
                                <Progress
                                  value={rating === 5 ? 70 : rating === 4 ? 20 : rating === 3 ? 10 : 0}
                                  className="h-2 flex-1"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                        
                        {/* Individual reviews */}
                        {reviews.map((review) => (
                          <div key={review.id} className="border-b border-border last:border-0 pb-6 last:pb-0">
                            <div className="flex items-start gap-4">
                              <img
                                src={review.mentee_picture || '/default-avatar.png'}
                                alt={review.mentee_name}
                                className="w-12 h-12 rounded-full border-2 border-primary/20"
                              />
                              <div className="flex-1">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2">
                                  <span className="font-medium text-lg">{review.mentee_name}</span>
                                  <span className="text-sm text-muted-foreground">
                                    {new Date(review.created_at).toLocaleDateString()}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1 mb-3">
                                  {[...Array(5)].map((_, i) => (
                                    <Star
                                      key={i}
                                      size={16}
                                      className={i < review.rating ? 'text-yellow-400 fill-current' : 'text-muted-foreground'}
                                    />
                                  ))}
                                </div>
                                <p className="text-muted-foreground">{review.comment}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 space-y-4">
                        <Users className="mx-auto h-12 w-12 text-muted-foreground/50" />
                        <p className="text-muted-foreground">
                          Ce mentor n'a pas encore reçu d'avis.
                        </p>
                        <p className="text-sm text-muted-foreground/70">
                          Soyez le premier à partager votre expérience après avoir travaillé avec ce mentor.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader className="pb-3">
                <CardTitle className="text-center text-2xl">
                  {mentor.hourly_rate}€<span className="text-lg font-normal">/heure</span>
                </CardTitle>
                <CardDescription className="text-center">Tarif de base</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Note moyenne</span>
                    <div className="flex items-center gap-1">
                      <Star size={16} className="text-yellow-400 fill-current" />
                      <span className="font-medium">
                        {Array.isArray(mentor.average_rating)
                          ? (mentor.average_rating.length > 0 ? Number(mentor.average_rating[0]).toFixed(1) : '0.0')
                          : Number(mentor.average_rating).toFixed(1)
                        }
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Avis</span>
                    <span className="font-medium">{mentor.total_reviews}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Expérience</span>
                    <span className="font-medium">{mentor.years_of_experience} ans</span>
                  </div>
                  {mentor.availability && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Disponibilité</span>
                      <span className="font-medium">{mentor.availability}</span>
                    </div>
                  )}
                </div>
                
                <Separator />
                
                <div className="space-y-2">
                  <h3 className="text-sm font-medium">Ce que vous obtiendrez</h3>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle size={16} className="text-primary mt-0.5" />
                      <span>Sessions de mentorat personnalisées</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle size={16} className="text-primary mt-0.5" />
                      <span>Conseils d'expert dans le domaine</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle size={16} className="text-primary mt-0.5" />
                      <span>Suivi de progression régulier</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle size={16} className="text-primary mt-0.5" />
                      <span>Ressources et documentation</span>
                    </li>
                  </ul>
                </div>
                
                <Button
                  className="w-full"
                  onClick={() => setShowMentorshipRequestModal(true)}
                  disabled={!canSendRequest() || checkingMentorship}
                >
                  <Mail className="mr-2 h-4 w-4" />
                  {getRequestButtonText()}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <Footer />

      {/* Mentorship Request Modal */}
      <MentorshipRequestModal
        mentor={mentor}
        isOpen={showMentorshipRequestModal}
        onClose={() => setShowMentorshipRequestModal(false)}
      />
    </div>
  );
};

export default MentorProfile;