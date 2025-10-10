/**
 * ResourceDetail - Detailed view of a single resource.
 *
 * Features:
 * - Full resource information display
 * - Download functionality for files (authenticated users only)
 * - Video embed for YouTube videos
 * - Related resources suggestions
 * - Social sharing options
 *
 * URL: /resources/detail/:id
 *
 * API endpoints used:
 * - GET /api/resources/{id}/ - Get resource details
 * - GET /api/resources/{id}/download/ - Download resource file
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  ExternalLink,
  Share2,
  BookOpen,
  Video,
  FileText,
  Clock,
  Eye,
  Star,
  MapPin,
  Calendar,
  User,
  Tag,
  Heart,
  Bookmark,
  ThumbsUp
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/use-toast';
import axios from '@/lib/axios';

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface Resource {
  id: number;
  title: string;
  description: string;
  type: 'article' | 'video' | 'pdf' | 'template' | 'podcast' | 'image';
  url: string;
  file?: string;
  category: Category;
  source: string;
  origin: 'local' | 'international';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  tags: string[];
  content?: string;
  summary?: string;
  keypoints: string[];
  duration?: string;
  created_by: string;
  status: 'pending' | 'validated' | 'rejected';
  featured: boolean;
  created_at: string;
  download_url?: string;
}

const ResourceDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [resource, setResource] = useState<Resource | null>(null);
  const [relatedResources, setRelatedResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  // Get resource type icon and color
  const getTypeInfo = (type: string) => {
    const typeInfo = {
      article: { icon: BookOpen, color: 'text-green-600', bgColor: 'bg-green-100' },
      video: { icon: Video, color: 'text-blue-600', bgColor: 'bg-blue-100' },
      pdf: { icon: FileText, color: 'text-red-600', bgColor: 'bg-red-100' },
      template: { icon: Download, color: 'text-purple-600', bgColor: 'bg-purple-100' },
      podcast: { icon: BookOpen, color: 'text-orange-600', bgColor: 'bg-orange-100' },
      image: { icon: FileText, color: 'text-pink-600', bgColor: 'bg-pink-100' }
    };
    return typeInfo[type as keyof typeof typeInfo] || {
      icon: FileText,
      color: 'text-gray-600',
      bgColor: 'bg-gray-100'
    };
  };

  // Difficulty colors
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800 border-green-200';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'advanced': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Get YouTube video ID from URL
  const getYouTubeVideoId = (url: string) => {
    const match = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
    return match ? match[1] : null;
  };

  // Fetch resource details
  const fetchResource = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const response = await axios.get<Resource>(`/resources/${id}/`);
      setResource(response.data);

      // Fetch related resources (same category, different resource)
      fetchRelatedResources(response.data.category.id, response.data.id);
    } catch (error: any) {
      console.error('Error fetching resource:', error);
      if (error.response?.status === 404) {
        toast({
          title: "Ressource non trouvée",
          description: "La ressource demandée n'existe pas ou n'est pas accessible.",
          variant: "destructive",
        });
        navigate('/resources');
      } else {
        toast({
          title: "Erreur",
          description: "Impossible de charger la ressource.",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Fetch related resources
  const fetchRelatedResources = async (categoryId: number, excludeId: number) => {
    try {
      const response = await axios.get<{ results: Resource[] }>(`/resources/?category=${categoryId}&page_size=3`);
      setRelatedResources(response.data.results.filter((r: Resource) => r.id !== excludeId));
    } catch (error) {
      console.error('Error fetching related resources:', error);
    }
  };

  // Handle download
  const handleDownload = async () => {
    if (!resource) return;

    try {
      setDownloading(true);
      const response = await axios.get(`/resources/${resource.id}/download/`, {
        responseType: 'blob' // Important for file downloads
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', response.data.filename || 'download');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast({
        title: "Téléchargement réussi",
        description: "Le fichier a été téléchargé avec succès.",
      });
    } catch (error: any) {
      console.error('Download error:', error);
      if (error.response?.status === 403) {
        toast({
          title: "Accès refusé",
          description: "Vous devez être connecté pour télécharger cette ressource.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Erreur de téléchargement",
          description: "Impossible de télécharger le fichier.",
          variant: "destructive",
        });
      }
    } finally {
      setDownloading(false);
    }
  };

  // Handle external link
  const handleExternalLink = () => {
    if (resource?.url) {
      window.open(resource.url, '_blank', 'noopener,noreferrer');
    }
  };

  // Initialize
  useEffect(() => {
    fetchResource();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <Button variant="ghost" onClick={() => navigate('/resources')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour aux ressources
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Skeleton className="h-8 w-3/4 mb-4" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-2/3 mb-6" />
              <Skeleton className="h-64 w-full rounded-lg mb-6" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-5/6" />
            </div>
            <div className="lg:col-span-1">
              <Card>
                <CardContent className="p-6">
                  <Skeleton className="h-12 w-full mb-4" />
                  <Skeleton className="h-4 w-full mb-2" />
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

  if (!resource) {
    return null;
  }

  const typeInfo = getTypeInfo(resource.type);
  const videoId = resource.type === 'video' ? getYouTubeVideoId(resource.url) : null;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back button */}
        <div className="mb-6">
          <Button variant="ghost" onClick={() => navigate('/resources')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour aux ressources
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2">
            {/* Header */}
            <div className="mb-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${typeInfo.bgColor}`}>
                    <typeInfo.icon className={`h-6 w-6 ${typeInfo.color}`} />
                  </div>
                  <div>
                    <Badge variant="outline" className="mb-2">
                      {resource.type === 'pdf' ? 'PDF/Ebook' :
                       resource.type === 'article' ? 'Article' :
                       resource.type === 'video' ? 'Vidéo' :
                       resource.type === 'template' ? 'Template' :
                       resource.type === 'podcast' ? 'Podcast' : 'Image'}
                    </Badge>
                    <Badge className={getDifficultyColor(resource.difficulty)}>
                      {resource.difficulty}
                    </Badge>
                  </div>
                </div>

                {resource.featured && (
                  <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                    <Star className="h-3 w-3 mr-1" />
                    Mis en avant
                  </Badge>
                )}
              </div>

              <h1 className="text-3xl font-bold text-foreground mb-4">{resource.title}</h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6">
                <div className="flex items-center gap-1">
                  <User className="h-4 w-4" />
                  <span>{resource.created_by}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(resource.created_at).toLocaleDateString()}</span>
                </div>
                {resource.duration && (
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{resource.duration}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  <span>{resource.origin === 'local' ? '🇨🇲 Local' : 'International'}</span>
                </div>
                <Badge variant="secondary">{resource.category.name}</Badge>
              </div>
            </div>

            {/* Video embed for YouTube videos */}
            {videoId && (
              <div className="mb-6">
                <div className="aspect-video rounded-lg overflow-hidden">
                  <iframe
                    src={`https://www.youtube.com/embed/${videoId}`}
                    title={resource.title}
                    className="w-full h-full"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>
            )}

            {/* Description */}
            <div className="prose prose-gray max-w-none mb-6">
              <h2 className="text-xl font-semibold mb-3">Description</h2>
              <p className="text-muted-foreground whitespace-pre-line">{resource.description}</p>
            </div>

            {/* Resource Content - Display for all types if content exists */}
            {resource.content && (
              <div className="prose prose-gray max-w-none mb-6">
                <h2 className="text-xl font-semibold mb-3">
                  {resource.type === 'article' ? 'Contenu de l\'article' :
                   resource.type === 'video' ? 'Transcription/Contenu' :
                   resource.type === 'podcast' ? 'Transcription/Notes' :
                   'Contenu'}
                </h2>
                <div className="bg-muted/30 rounded-lg p-6">
                  <div className="whitespace-pre-line text-foreground leading-relaxed">
                    {resource.content}
                  </div>
                </div>
              </div>
            )}

            {/* Summary and Keypoints - Display for any resource that has them */}
            {(resource.summary || resource.keypoints.length > 0) && (
              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-3">
                  {resource.type === 'video' ? 'À propos de cette vidéo' :
                   resource.type === 'podcast' ? 'À propos de ce podcast' :
                   resource.type === 'article' ? 'À propos de cet article' :
                   'À propos de cette ressource'}
                </h2>

                {resource.summary && (
                  <div className={`rounded-lg p-6 mb-4 ${
                    resource.type === 'video' ? 'bg-blue-50 dark:bg-blue-950/20' :
                    resource.type === 'podcast' ? 'bg-orange-50 dark:bg-orange-950/20' :
                    'bg-gray-50 dark:bg-gray-950/20'
                  }`}>
                    <h3 className={`font-semibold mb-3 ${
                      resource.type === 'video' ? 'text-blue-900 dark:text-blue-100' :
                      resource.type === 'podcast' ? 'text-orange-900 dark:text-orange-100' :
                      'text-gray-900 dark:text-gray-100'
                    }`}>Résumé</h3>
                    <p className={`whitespace-pre-line leading-relaxed ${
                      resource.type === 'video' ? 'text-blue-800 dark:text-blue-200' :
                      resource.type === 'podcast' ? 'text-orange-800 dark:text-orange-200' :
                      'text-gray-800 dark:text-gray-200'
                    }`}>
                      {resource.summary}
                    </p>
                  </div>
                )}

                {resource.keypoints.length > 0 && (
                  <div className={`rounded-lg p-6 ${
                    resource.type === 'video' ? 'bg-green-50 dark:bg-green-950/20' :
                    resource.type === 'podcast' ? 'bg-orange-50 dark:bg-orange-950/20' :
                    'bg-gray-50 dark:bg-gray-950/20'
                  }`}>
                    <h3 className={`font-semibold mb-3 ${
                      resource.type === 'video' ? 'text-green-900 dark:text-green-100' :
                      resource.type === 'podcast' ? 'text-orange-900 dark:text-orange-100' :
                      'text-gray-900 dark:text-gray-100'
                    }`}>
                      {resource.type === 'video' ? 'Points clés abordés' :
                       resource.type === 'podcast' ? 'Sujets abordés' :
                       'Points clés'}
                    </h3>
                    <ul className="space-y-2">
                      {resource.keypoints.map((point, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <div className={`w-6 h-6 rounded-full text-white text-xs flex items-center justify-center flex-shrink-0 mt-0.5 ${
                            resource.type === 'video' ? 'bg-green-500' :
                            resource.type === 'podcast' ? 'bg-orange-500' :
                            'bg-gray-500'
                          }`}>
                            {index + 1}
                          </div>
                          <span className={`${
                            resource.type === 'video' ? 'text-green-800 dark:text-green-200' :
                            resource.type === 'podcast' ? 'text-orange-800 dark:text-orange-200' :
                            'text-gray-800 dark:text-gray-200'
                          }`}>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Tags */}
            {resource.tags.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  Tags
                </h3>
                <div className="flex flex-wrap gap-2">
                  {resource.tags.map((tag, index) => (
                    <Badge key={index} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Related resources */}
            {relatedResources.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-4">Ressources similaires</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {relatedResources.map((related) => (
                    <Card key={related.id} className="hover:shadow-md transition-shadow cursor-pointer"
                          onClick={() => navigate(`/resources/detail/${related.id}`)}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className={`p-1.5 rounded ${getTypeInfo(related.type).bgColor}`}>
                            {React.createElement(getTypeInfo(related.type).icon, {
                              className: `h-4 w-4 ${getTypeInfo(related.type).color}`
                            })}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-sm line-clamp-2 mb-1">{related.title}</h4>
                            <Badge variant="outline" className="text-xs">
                              {related.type}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Download button for files */}
                {(resource.type === 'pdf' || resource.type === 'template') && resource.download_url && (
                  <Button
                    className="w-full"
                    onClick={handleDownload}
                    disabled={downloading}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    {downloading ? 'Téléchargement...' : 'Télécharger'}
                  </Button>
                )}

                {/* External link button */}
                {resource.url && (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={handleExternalLink}
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    {resource.type === 'video' ? 'Voir la vidéo' : 'Voir la source'}
                  </Button>
                )}

                {/* Share button */}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: resource.title,
                        text: resource.description,
                        url: window.location.href,
                      });
                    } else {
                      navigator.clipboard.writeText(window.location.href);
                      toast({
                        title: "Lien copié",
                        description: "Le lien de la ressource a été copié dans le presse-papiers.",
                      });
                    }
                  }}
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  Partager
                </Button>

                <Separator />

                {/* Resource info */}
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="font-medium">Source:</span>
                    <p className="text-muted-foreground">{resource.source}</p>
                  </div>

                  <div>
                    <span className="font-medium">Catégorie:</span>
                    <p className="text-muted-foreground">{resource.category.name}</p>
                  </div>

                  <div>
                    <span className="font-medium">Difficulté:</span>
                    <p className="text-muted-foreground capitalize">{resource.difficulty}</p>
                  </div>

                  <div>
                    <span className="font-medium">Origine:</span>
                    <p className="text-muted-foreground">
                      {resource.origin === 'local' ? '🇨🇲 Cameroun' : 'International'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ResourceDetail;