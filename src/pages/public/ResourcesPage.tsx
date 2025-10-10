/**
 * ResourcesPage - Main public page for educational resources.
 *
 * Features:
 * - Displays all validated resources with filtering and search
 * - Grid layout with resource cards
 * - Pagination support
 * - Quick filter chips for tags
 * - Featured resources carousel
 *
 * API endpoints used:
 * - GET /api/resources/ - List resources with filters
 * - GET /api/categories/ - Get available categories
 * - GET /api/resources/featured/ - Get featured resources
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  BookOpen,
  Video,
  FileText,
  Download,
  Star,
  MapPin,
  Clock,
  Eye,
  Plus
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../registry/new-york-v4/ui/select';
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
  created_by: string;
  status: 'pending' | 'validated' | 'rejected';
  featured: boolean;
  created_at: string;
  download_url?: string;
}

interface ResourcesResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Resource[];
}

const ResourcesPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  // State management
  const [resources, setResources] = useState<Resource[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredResources, setFeaturedResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedOrigin, setSelectedOrigin] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Resource type icons
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return <Video className="h-4 w-4" />;
      case 'pdf': return <FileText className="h-4 w-4" />;
      case 'article': return <BookOpen className="h-4 w-4" />;
      case 'template': return <Download className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  // Resource type labels
  const getTypeLabel = (type: string) => {
    const labels = {
      article: 'Article',
      video: 'Vidéo',
      pdf: 'PDF/Ebook',
      template: 'Template',
      podcast: 'Podcast',
      image: 'Image'
    };
    return labels[type as keyof typeof labels] || type;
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

  // Fetch resources with filters
  const fetchResources = async (page = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
      });

      if (searchQuery) params.append('q', searchQuery);
      if (selectedType !== 'all') params.append('type', selectedType);
      if (selectedCategory !== 'all') params.append('category', selectedCategory);
      if (selectedOrigin !== 'all') params.append('origin', selectedOrigin);
      if (selectedDifficulty !== 'all') params.append('difficulty', selectedDifficulty);
      if (selectedTags.length > 0) params.append('tags', selectedTags.join(','));

      const response = await axios.get<ResourcesResponse>(`/resources/?${params}`);
      setResources(response.data.results);
      setTotalPages(Math.ceil(response.data.count / 10)); // Assuming page_size=10
      setCurrentPage(page);
    } catch (error) {
      console.error('Error fetching resources:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les ressources.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const response = await axios.get<Category[]>('/resources/categories/');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  // Fetch featured resources
  const fetchFeaturedResources = async () => {
    try {
      const response = await axios.get<Resource[]>('/resources/featured/');
      setFeaturedResources(response.data);
    } catch (error) {
      console.error('Error fetching featured resources:', error);
    }
  };

  // Handle search
  const handleSearch = () => {
    fetchResources(1);
  };

  // Handle filter changes
  const handleFilterChange = () => {
    fetchResources(1);
  };

  // Handle tag selection
  const handleTagToggle = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  // Get all unique tags from resources
  const getAllTags = () => {
    const tagSet = new Set<string>();
    resources.forEach(resource => {
      resource.tags.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet).slice(0, 10); // Limit to 10 most common tags
  };

  // Initialize data
  useEffect(() => {
    fetchCategories();
    fetchFeaturedResources();
    fetchResources();
  }, []);

  // Refetch when filters change
  useEffect(() => {
    handleFilterChange();
  }, [selectedType, selectedCategory, selectedOrigin, selectedDifficulty, selectedTags]);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary/10 to-secondary/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Ressources pédagogiques
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Découvrez une collection de ressources éducatives pour accélérer votre apprentissage
              en développement et technologies.
            </p>

            {/* Search Bar */}
            <div className="max-w-md mx-auto flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Rechercher des ressources..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-10"
                />
              </div>
              <Button onClick={handleSearch}>
                Rechercher
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Featured Resources Carousel */}
        {featuredResources.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Star className="h-6 w-6 text-yellow-500" />
              Ressources mises en avant
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredResources.slice(0, 3).map((resource) => (
                <Card key={resource.id} className="hover:shadow-lg transition-shadow cursor-pointer border-primary/20"
                      onClick={() => navigate(`/resources/detail/${resource.id}`)}>
                  <CardContent className="p-6">
                    {/* Resource Preview */}
                    <div className="mb-4 relative">
                      {resource.type === 'image' && resource.url ? (
                        <div className="relative">
                          <img
                            src={resource.url}
                            alt={resource.title}
                            className="w-full h-24 object-cover rounded-md"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/api/placeholder/400/200?text=Image';
                            }}
                          />
                          <div className="absolute inset-0 bg-black/20 rounded-md flex items-center justify-center">
                            <div className="bg-white/90 rounded-full p-1.5">
                              <FileText className="h-4 w-4 text-gray-700" />
                            </div>
                          </div>
                        </div>
                      ) : resource.type === 'video' ? (
                        <div className="relative">
                          {(() => {
                            const videoId = resource.url ? getYouTubeVideoId(resource.url) : null;
                            return videoId ? (
                              <img
                                src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
                                alt={resource.title}
                                className="w-full h-24 object-cover rounded-md"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
                                }}
                              />
                            ) : (
                              <div className="w-full h-24 bg-gradient-to-br from-red-100 to-red-200 rounded-md flex items-center justify-center">
                                <Video className="h-8 w-8 text-red-500" />
                              </div>
                            );
                          })()}
                          <div className="absolute inset-0 bg-black/30 rounded-md flex items-center justify-center">
                            <div className="bg-white/90 rounded-full p-2">
                              <Video className="h-4 w-4 text-red-600" />
                            </div>
                          </div>
                        </div>
                      ) : resource.type === 'pdf' ? (
                        <div className="w-full h-24 bg-gradient-to-br from-red-100 to-red-200 rounded-md flex items-center justify-center relative">
                          <FileText className="h-8 w-8 text-red-500" />
                          <div className="absolute top-1 right-1 bg-white/90 rounded-full p-1">
                            <FileText className="h-3 w-3 text-red-600" />
                          </div>
                        </div>
                      ) : resource.type === 'article' ? (
                        <div className="w-full h-24 bg-gradient-to-br from-green-100 to-green-200 rounded-md flex items-center justify-center relative">
                          <BookOpen className="h-8 w-8 text-green-500" />
                          <div className="absolute top-1 right-1 bg-white/90 rounded-full p-1">
                            <BookOpen className="h-3 w-3 text-green-600" />
                          </div>
                        </div>
                      ) : resource.type === 'template' ? (
                        <div className="w-full h-24 bg-gradient-to-br from-purple-100 to-purple-200 rounded-md flex items-center justify-center relative">
                          <Download className="h-8 w-8 text-purple-500" />
                          <div className="absolute top-1 right-1 bg-white/90 rounded-full p-1">
                            <Download className="h-3 w-3 text-purple-600" />
                          </div>
                        </div>
                      ) : resource.type === 'podcast' ? (
                        <div className="w-full h-24 bg-gradient-to-br from-orange-100 to-orange-200 rounded-md flex items-center justify-center relative">
                          <BookOpen className="h-8 w-8 text-orange-500" />
                          <div className="absolute top-1 right-1 bg-white/90 rounded-full p-1">
                            <BookOpen className="h-3 w-3 text-orange-600" />
                          </div>
                        </div>
                      ) : (
                        <div className="w-full h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-md flex items-center justify-center relative">
                          <FileText className="h-8 w-8 text-gray-500" />
                          <div className="absolute top-1 right-1 bg-white/90 rounded-full p-1">
                            <FileText className="h-3 w-3 text-gray-600" />
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-start justify-between mb-3">
                      <Badge variant="outline" className="text-xs">
                        {getTypeLabel(resource.type)}
                      </Badge>
                      <Badge className={getDifficultyColor(resource.difficulty)}>
                        {resource.difficulty}
                      </Badge>
                    </div>
                    <h3 className="font-semibold text-lg mb-2 line-clamp-2">{resource.title}</h3>
                    <p className="text-muted-foreground text-sm mb-3 line-clamp-2">{resource.description}</p>
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary">{resource.category.name}</Badge>
                      {resource.origin === 'local' && (
                        <Badge variant="outline" className="text-xs">
                          🇨🇲 Local
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Filters */}
        <section className="mb-8">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <span className="font-medium">Filtres:</span>
            </div>

            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                <SelectItem value="video">Vidéos</SelectItem>
                <SelectItem value="article">Articles</SelectItem>
                <SelectItem value="pdf">PDFs</SelectItem>
                <SelectItem value="template">Templates</SelectItem>
                <SelectItem value="podcast">Podcasts</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Catégorie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les catégories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id.toString()}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedOrigin} onValueChange={setSelectedOrigin}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Origine" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes origines</SelectItem>
                <SelectItem value="local">🇨🇲 Local</SelectItem>
                <SelectItem value="international">International</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Difficulté" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes difficultés</SelectItem>
                <SelectItem value="beginner">Débutant</SelectItem>
                <SelectItem value="intermediate">Intermédiaire</SelectItem>
                <SelectItem value="advanced">Avancé</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tag filters */}
          <div className="mt-4">
            <div className="flex flex-wrap gap-2">
              {getAllTags().map((tag) => (
                <Badge
                  key={tag}
                  variant={selectedTags.includes(tag) ? "default" : "outline"}
                  className="cursor-pointer hover:bg-primary/20"
                  onClick={() => handleTagToggle(tag)}
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        </section>

        {/* Resources Grid */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">
              {loading ? 'Chargement...' : `${resources.length} ressource(s) trouvée(s)`}
            </h2>
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              <Plus className="h-4 w-4 mr-2" />
              Proposer une ressource
            </Button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-4 w-3/4 mb-3" />
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-2/3 mb-4" />
                    <div className="flex gap-2">
                      <Skeleton className="h-6 w-16" />
                      <Skeleton className="h-6 w-20" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : resources.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resources.map((resource) => (
                <Card key={resource.id} className="hover:shadow-lg transition-shadow cursor-pointer"
                      onClick={() => navigate(`/resources/detail/${resource.id}`)}>
                  <CardContent className="p-6">
                    {/* Resource Preview */}
                    <div className="mb-4 relative">
                      {resource.type === 'image' && resource.url ? (
                        <div className="relative">
                          <img
                            src={resource.url}
                            alt={resource.title}
                            className="w-full h-32 object-cover rounded-md"
                            onError={(e) => {
                              // Fallback to generic image preview
                              (e.target as HTMLImageElement).src = '/api/placeholder/400/200?text=Image';
                            }}
                          />
                          <div className="absolute inset-0 bg-black/20 rounded-md flex items-center justify-center">
                            <div className="bg-white/90 rounded-full p-2">
                              <FileText className="h-6 w-6 text-gray-700" />
                            </div>
                          </div>
                        </div>
                      ) : resource.type === 'video' ? (
                        <div className="relative">
                          {(() => {
                            const videoId = resource.url ? getYouTubeVideoId(resource.url) : null;
                            return videoId ? (
                              <img
                                src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
                                alt={resource.title}
                                className="w-full h-32 object-cover rounded-md"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
                                }}
                              />
                            ) : (
                              <div className="w-full h-32 bg-gradient-to-br from-red-100 to-red-200 rounded-md flex items-center justify-center">
                                <Video className="h-12 w-12 text-red-500" />
                              </div>
                            );
                          })()}
                          <div className="absolute inset-0 bg-black/30 rounded-md flex items-center justify-center">
                            <div className="bg-white/90 rounded-full p-3">
                              <Video className="h-6 w-6 text-red-600" />
                            </div>
                          </div>
                        </div>
                      ) : resource.type === 'pdf' ? (
                        <div className="w-full h-32 bg-gradient-to-br from-red-100 to-red-200 rounded-md flex items-center justify-center relative">
                          <FileText className="h-12 w-12 text-red-500" />
                          <div className="absolute top-2 right-2 bg-white/90 rounded-full p-1">
                            <FileText className="h-4 w-4 text-red-600" />
                          </div>
                        </div>
                      ) : resource.type === 'article' ? (
                        <div className="w-full h-32 bg-gradient-to-br from-green-100 to-green-200 rounded-md flex items-center justify-center relative">
                          <BookOpen className="h-12 w-12 text-green-500" />
                          <div className="absolute top-2 right-2 bg-white/90 rounded-full p-1">
                            <BookOpen className="h-4 w-4 text-green-600" />
                          </div>
                        </div>
                      ) : resource.type === 'template' ? (
                        <div className="w-full h-32 bg-gradient-to-br from-purple-100 to-purple-200 rounded-md flex items-center justify-center relative">
                          <Download className="h-12 w-12 text-purple-500" />
                          <div className="absolute top-2 right-2 bg-white/90 rounded-full p-1">
                            <Download className="h-4 w-4 text-purple-600" />
                          </div>
                        </div>
                      ) : resource.type === 'podcast' ? (
                        <div className="w-full h-32 bg-gradient-to-br from-orange-100 to-orange-200 rounded-md flex items-center justify-center relative">
                          <BookOpen className="h-12 w-12 text-orange-500" />
                          <div className="absolute top-2 right-2 bg-white/90 rounded-full p-1">
                            <BookOpen className="h-4 w-4 text-orange-600" />
                          </div>
                        </div>
                      ) : (
                        <div className="w-full h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-md flex items-center justify-center relative">
                          <FileText className="h-12 w-12 text-gray-500" />
                          <div className="absolute top-2 right-2 bg-white/90 rounded-full p-1">
                            <FileText className="h-4 w-4 text-gray-600" />
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-start justify-between mb-3">
                      <Badge variant="outline" className="text-xs">
                        {getTypeLabel(resource.type)}
                      </Badge>
                      <Badge className={getDifficultyColor(resource.difficulty)}>
                        {resource.difficulty}
                      </Badge>
                    </div>

                    <h3 className="font-semibold text-lg mb-2 line-clamp-2">{resource.title}</h3>
                    <p className="text-muted-foreground text-sm mb-3 line-clamp-2">{resource.description}</p>

                    <div className="flex items-center justify-between mb-3">
                      <Badge variant="secondary">{resource.category.name}</Badge>
                      {resource.origin === 'local' && (
                        <Badge variant="outline" className="text-xs">
                          🇨🇲 Local
                        </Badge>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1 mb-4">
                      {resource.tags.slice(0, 3).map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {resource.tags.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{resource.tags.length - 3}
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{new Date(resource.created_at).toLocaleDateString()}</span>
                      <div className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        <span>{resource.created_by}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <BookOpen className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium mb-2">Aucune ressource trouvée</h3>
              <p className="text-muted-foreground mb-4">
                Essayez de modifier vos critères de recherche ou de filtrage.
              </p>
              <Button onClick={() => {
                setSearchQuery('');
                setSelectedType('all');
                setSelectedCategory('all');
                setSelectedOrigin('all');
                setSelectedDifficulty('all');
                setSelectedTags([]);
                fetchResources(1);
              }}>
                Réinitialiser les filtres
              </Button>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center mt-8">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  disabled={currentPage === 1}
                  onClick={() => fetchResources(currentPage - 1)}
                >
                  Précédent
                </Button>
                {[...Array(totalPages)].map((_, i) => (
                  <Button
                    key={i + 1}
                    variant={currentPage === i + 1 ? "default" : "outline"}
                    onClick={() => fetchResources(i + 1)}
                  >
                    {i + 1}
                  </Button>
                ))}
                <Button
                  variant="outline"
                  disabled={currentPage === totalPages}
                  onClick={() => fetchResources(currentPage + 1)}
                >
                  Suivant
                </Button>
              </div>
            </div>
          )}
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default ResourcesPage;