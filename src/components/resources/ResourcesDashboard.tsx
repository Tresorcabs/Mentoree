/**
 * ResourcesDashboard - Mentee resources dashboard component.
 *
 * Shows validated resources, allows filtering and searching,
 * and provides access to resource submission.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Search,
  Filter,
  Plus,
  Download,
  ExternalLink,
  Eye,
  Star,
  MapPin,
  Video,
  FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../registry/new-york-v4/ui/select';
import { useToast } from '@/components/ui/use-toast';
import ResourceUploader from './ResourceUploader';
import { listResources, getCategories, downloadResource, type Resource, type Category } from '@/api/resources';

interface ResourcesDashboardProps {
  userRole?: 'mentee' | 'mentor';
}

const ResourcesDashboard: React.FC<ResourcesDashboardProps> = ({ userRole = 'mentee' }) => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [resources, setResources] = useState<Resource[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [initialLoading, setInitialLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedOrigin, setSelectedOrigin] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [showUploader, setShowUploader] = useState(false);
  const [downloading, setDownloading] = useState<number | null>(null);

  // Resource type icons
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return '🎥';
      case 'pdf': return '📄';
      case 'article': return '📝';
      case 'template': return '📋';
      case 'podcast': return '🎧';
      default: return '📄';
    }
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

  // Fetch resources
  const fetchResources = async (isInitialLoad = false) => {
    try {
      if (isInitialLoad) {
        setInitialLoading(true);
      } else {
        setLoading(true);
      }

      const params: any = {};

      if (searchQuery) params.q = searchQuery;
      if (selectedType !== 'all') params.type = selectedType;
      if (selectedCategory !== 'all') params.category = selectedCategory;
      if (selectedOrigin !== 'all') params.origin = selectedOrigin;
      if (selectedDifficulty !== 'all') params.difficulty = selectedDifficulty;

      const response = await listResources(params);
      setResources(response.results);
    } catch (error) {
      console.error('Error fetching resources:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les ressources.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  // Fetch categories
  const fetchCategoriesData = async () => {
    try {
      const cats = await getCategories();
      setCategories(cats);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  // Handle download
  const handleDownload = async (resource: Resource) => {
    if (!resource.download_url) return;

    try {
      setDownloading(resource.id);
      await downloadResource(resource.id);
      toast({
        title: "Téléchargement réussi",
        description: `Le fichier ${resource.title} a été téléchargé.`,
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
      setDownloading(null);
    }
  };

  // Handle external link
  const handleExternalLink = (resource: Resource) => {
    if (resource.url) {
      window.open(resource.url, '_blank', 'noopener,noreferrer');
    }
  };

  // Initialize data
  useEffect(() => {
    const loadInitialData = async () => {
      await fetchCategoriesData();
      await fetchResources(true);
    };
    loadInitialData();
  }, []);

  // Refetch when filters change
  useEffect(() => {
    if (!initialLoading) {
      fetchResources();
    }
  }, [selectedType, selectedCategory, selectedOrigin, selectedDifficulty]);

  // Loading screen
  if (initialLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-6">
          {/* Animated Logo/Icon */}
          <div className="relative">
            <div className="w-20 h-20 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
              <BookOpen className="h-10 w-10 text-primary animate-pulse" />
            </div>
            <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-spin border-t-primary"></div>
          </div>

          {/* Loading Text */}
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-foreground">Chargement des ressources</h2>
            <p className="text-muted-foreground">Préparation de votre bibliothèque pédagogique...</p>
          </div>

          {/* Progress Bar */}
          <div className="w-64 mx-auto">
            <div className="bg-secondary rounded-full h-2 overflow-hidden">
              <div className="bg-primary h-full rounded-full animate-pulse" style={{width: '60%'}}></div>
            </div>
          </div>

          {/* Loading Steps */}
          <div className="space-y-1 text-sm text-muted-foreground">
            <div className="flex items-center justify-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
              <span>Récupération des catégories</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{animationDelay: '200ms'}}></div>
              <span>Chargement des ressources</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{animationDelay: '400ms'}}></div>
              <span>Préparation de l'interface</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Ressources pédagogiques</h2>
          <p className="text-muted-foreground">
            Découvrez et téléchargez des ressources pour accélérer votre apprentissage
          </p>
        </div>
        <Button onClick={() => setShowUploader(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Proposer une ressource
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Rechercher des ressources..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && fetchResources(false)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous types</SelectItem>
                  <SelectItem value="video">Vidéos</SelectItem>
                  <SelectItem value="article">Articles</SelectItem>
                  <SelectItem value="pdf">PDFs</SelectItem>
                  <SelectItem value="template">Templates</SelectItem>
                  <SelectItem value="podcast">Podcasts</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="Catégorie" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes catégories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id.toString()}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedOrigin} onValueChange={setSelectedOrigin}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Origine" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes origines</SelectItem>
                  <SelectItem value="local">🇨🇲 Local</SelectItem>
                  <SelectItem value="international">International</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Niveau" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous niveaux</SelectItem>
                  <SelectItem value="beginner">Débutant</SelectItem>
                  <SelectItem value="intermediate">Intermédiaire</SelectItem>
                  <SelectItem value="advanced">Avancé</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resources List */}
      <div className="space-y-4">
        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Skeleton className="h-12 w-12 rounded" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-2/3" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : resources.length > 0 ? (
          <div className="space-y-4">
            {resources.map((resource) => (
              <Card key={resource.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    {/* Resource Preview */}
                    <div className="flex-shrink-0">
                      <div className="relative">
                        {resource.type === 'image' && resource.url ? (
                          <div className="relative">
                            <img
                              src={resource.url}
                              alt={resource.title}
                              className="w-16 h-16 object-cover rounded-md"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = '/api/placeholder/100/100?text=Image';
                              }}
                            />
                            <div className="absolute inset-0 bg-black/20 rounded-md flex items-center justify-center">
                              <div className="bg-white/90 rounded-full p-1">
                                <FileText className="h-3 w-3 text-gray-700" />
                              </div>
                            </div>
                          </div>
                        ) : resource.type === 'video' ? (
                          <div className="relative">
                            {(() => {
                              const videoId = resource.url ? getYouTubeVideoId(resource.url) : null;
                              return videoId ? (
                                <img
                                  src={`https://img.youtube.com/vi/${videoId}/default.jpg`}
                                  alt={resource.title}
                                  className="w-16 h-16 object-cover rounded-md"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = '/api/placeholder/100/100?text=Video';
                                  }}
                                />
                              ) : (
                                <div className="w-16 h-16 bg-gradient-to-br from-red-100 to-red-200 rounded-md flex items-center justify-center">
                                  <Video className="h-6 w-6 text-red-500" />
                                </div>
                              );
                            })()}
                            <div className="absolute inset-0 bg-black/30 rounded-md flex items-center justify-center">
                              <div className="bg-white/90 rounded-full p-1">
                                <Video className="h-3 w-3 text-red-600" />
                              </div>
                            </div>
                          </div>
                        ) : resource.type === 'pdf' ? (
                          <div className="w-16 h-16 bg-gradient-to-br from-red-100 to-red-200 rounded-md flex items-center justify-center relative">
                            <FileText className="h-6 w-6 text-red-500" />
                            <div className="absolute top-1 right-1 bg-white/90 rounded-full p-0.5">
                              <FileText className="h-2 w-2 text-red-600" />
                            </div>
                          </div>
                        ) : resource.type === 'article' ? (
                          <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-green-200 rounded-md flex items-center justify-center relative">
                            <BookOpen className="h-6 w-6 text-green-500" />
                            <div className="absolute top-1 right-1 bg-white/90 rounded-full p-0.5">
                              <BookOpen className="h-2 w-2 text-green-600" />
                            </div>
                          </div>
                        ) : resource.type === 'template' ? (
                          <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-purple-200 rounded-md flex items-center justify-center relative">
                            <Download className="h-6 w-6 text-purple-500" />
                            <div className="absolute top-1 right-1 bg-white/90 rounded-full p-0.5">
                              <Download className="h-2 w-2 text-purple-600" />
                            </div>
                          </div>
                        ) : resource.type === 'podcast' ? (
                          <div className="w-16 h-16 bg-gradient-to-br from-orange-100 to-orange-200 rounded-md flex items-center justify-center relative">
                            <BookOpen className="h-6 w-6 text-orange-500" />
                            <div className="absolute top-1 right-1 bg-white/90 rounded-full p-0.5">
                              <BookOpen className="h-2 w-2 text-orange-600" />
                            </div>
                          </div>
                        ) : (
                          <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-md flex items-center justify-center relative">
                            <FileText className="h-6 w-6 text-gray-500" />
                            <div className="absolute top-1 right-1 bg-white/90 rounded-full p-0.5">
                              <FileText className="h-2 w-2 text-gray-600" />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Resource Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-lg line-clamp-1">{resource.title}</h3>
                            {resource.featured && (
                              <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                                <Star className="h-3 w-3 mr-1" />
                                Mis en avant
                              </Badge>
                            )}
                          </div>

                          <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
                            {resource.description}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 mb-3">
                            <Badge variant="outline">{resource.category.name}</Badge>
                            <Badge className={getDifficultyColor(resource.difficulty)}>
                              {resource.difficulty}
                            </Badge>
                            {resource.origin === 'local' && (
                              <Badge variant="outline" className="text-xs">
                                🇨🇲 Local
                              </Badge>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-1 mb-3">
                            {resource.tags.slice(0, 4).map((tag, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                            {resource.tags.length > 4 && (
                              <Badge variant="secondary" className="text-xs">
                                +{resource.tags.length - 4}
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              {resource.created_by}
                            </span>
                            <span>{new Date(resource.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col gap-2">
                          {resource.download_url && (
                            <Button
                              size="sm"
                              onClick={() => handleDownload(resource)}
                              disabled={downloading === resource.id}
                              className="whitespace-nowrap"
                            >
                              <Download className="h-3 w-3 mr-1" />
                              {downloading === resource.id ? 'Téléchargement...' : 'Télécharger'}
                            </Button>
                          )}

                          {resource.url && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleExternalLink(resource)}
                              className="whitespace-nowrap"
                            >
                              <ExternalLink className="h-3 w-3 mr-1" />
                              Voir
                            </Button>
                          )}

                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => navigate(`/resources/detail/${resource.id}`)}
                          >
                            Détails
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <BookOpen className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium mb-2">Aucune ressource trouvée</h3>
              <p className="text-muted-foreground mb-4">
                Essayez de modifier vos critères de recherche ou proposez une nouvelle ressource.
              </p>
              <Button onClick={() => setShowUploader(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Proposer une ressource
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Resource Uploader Modal */}
      {showUploader && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="max-h-[90vh] overflow-y-auto">
            <ResourceUploader
              onSuccess={() => {
                setShowUploader(false);
                fetchResources(false);
              }}
              onCancel={() => setShowUploader(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ResourcesDashboard;