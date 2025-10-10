/**
 * ResourceUploader - Form component for submitting new resources.
 *
 * Features:
 * - Form validation for different resource types
 * - File upload for PDFs and templates
 * - Tag management with chips
 * - Dynamic field requirements based on resource type
 *
 * Used in:
 * - Mentor dashboard
 * - Mentee dashboard
 *
 * API endpoint: POST /api/resources/
 */

import React, { useState, useEffect } from 'react';
import {
  Upload,
  X,
  Plus,
  FileText,
  Video,
  BookOpen,
  Download,
  Image as ImageIcon,
  Headphones
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../registry/new-york-v4/ui/select';
import { useToast } from '@/components/ui/use-toast';
import axios from '@/lib/axios';

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface ResourceFormData {
  title: string;
  description: string;
  type: string;
  url: string;
  file: File | null;
  category_id: string;
  source: string;
  origin: string;
  difficulty: string;
  tags: string[];
  content: string;
  summary: string;
  keypoints: string[];
  duration: string;
}

interface ResourceUploaderProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

const ResourceUploader: React.FC<ResourceUploaderProps> = ({ onSuccess, onCancel }) => {
  const { toast } = useToast();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<ResourceFormData>({
    title: '',
    description: '',
    type: '',
    url: '',
    file: null,
    category_id: '',
    source: 'manual',
    origin: 'international',
    difficulty: 'beginner',
    tags: [],
    content: '',
    summary: '',
    keypoints: [],
    duration: ''
  });
  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Resource type options
  const resourceTypes = [
    { value: 'article', label: 'Article', icon: BookOpen },
    { value: 'video', label: 'Vidéo', icon: Video },
    { value: 'pdf', label: 'PDF/Ebook', icon: FileText },
    { value: 'template', label: 'Template', icon: Download },
    { value: 'podcast', label: 'Podcast', icon: Headphones },
    { value: 'image', label: 'Image', icon: ImageIcon }
  ];

  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get<Category[]>('/resources/categories/');
        setCategories(response.data);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };
    fetchCategories();
  }, []);

  // Handle form input changes
  const handleInputChange = (field: keyof ResourceFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Handle file upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      // Validate file size (20MB limit)
      if (file.size > 20 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, file: 'Le fichier ne doit pas dépasser 20MB.' }));
        return;
      }

      // Validate file type
      const allowedTypes = ['application/pdf', 'application/zip', 'image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        setErrors(prev => ({
          ...prev,
          file: 'Type de fichier non autorisé. Utilisez PDF, ZIP, JPG ou PNG.'
        }));
        return;
      }
    }

    setFormData(prev => ({ ...prev, file }));
    setErrors(prev => ({ ...prev, file: '' }));
  };

  // Handle tag addition
  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !formData.tags.includes(tag)) {
      setFormData(prev => ({ ...prev, tags: [...prev.tags, tag] }));
      setTagInput('');
    }
  };

  // Handle tag removal
  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  // Handle tag input key press
  const handleTagKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Le titre est requis.';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'La description est requise.';
    }

    if (!formData.type) {
      newErrors.type = 'Le type de ressource est requis.';
    }

    if (!formData.category_id) {
      newErrors.category_id = 'La catégorie est requise.';
    }

    // Type-specific validation
    if (formData.type === 'video' && !formData.url.trim()) {
      newErrors.url = 'L\'URL est requise pour les vidéos.';
    }

    if ((formData.type === 'pdf' || formData.type === 'template') &&
        !formData.url.trim() && !formData.file) {
      newErrors.url = 'L\'URL ou un fichier est requis pour ce type de ressource.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const submitData = new FormData();

      // Add basic fields
      submitData.append('title', formData.title);
      submitData.append('description', formData.description);
      submitData.append('type', formData.type);
      submitData.append('category_id', formData.category_id);
      submitData.append('source', formData.source);
      submitData.append('origin', formData.origin);
      submitData.append('difficulty', formData.difficulty);

      // Add URL if provided
      if (formData.url.trim()) {
        submitData.append('url', formData.url);
      }

      // Add file if provided
      if (formData.file) {
        submitData.append('file', formData.file);
      }

      // Add content for articles
      if (formData.content.trim()) {
        submitData.append('content', formData.content);
      }

      // Add summary for videos/podcasts
      if (formData.summary.trim()) {
        submitData.append('summary', formData.summary);
      }

      // Add keypoints for videos/podcasts
      if (formData.keypoints.length > 0) {
        submitData.append('keypoints', JSON.stringify(formData.keypoints.filter(point => point.trim())));
      }

      // Add duration for videos/podcasts
      if (formData.duration.trim()) {
        submitData.append('duration', formData.duration);
      }

      // Add tags as JSON
      submitData.append('tags', JSON.stringify(formData.tags));

      await axios.post('/resources/', submitData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast({
        title: "Ressource soumise",
        description: "Votre ressource a été soumise et sera validée par un administrateur.",
      });

      // Reset form
      setFormData({
        title: '',
        description: '',
        type: '',
        url: '',
        file: null,
        category_id: '',
        source: 'manual',
        origin: 'international',
        difficulty: 'beginner',
        tags: [],
        content: '',
        summary: '',
        keypoints: [],
        duration: ''
      });
      setTagInput('');
      setErrors({});

      onSuccess?.();
    } catch (error: any) {
      console.error('Error submitting resource:', error);
      if (error.response?.data) {
        setErrors(error.response.data);
      }
      toast({
        title: "Erreur",
        description: "Impossible de soumettre la ressource. Veuillez réessayer.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Proposer une ressource
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div>
            <Label htmlFor="title">Titre *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder="Entrez le titre de la ressource"
              className={errors.title ? 'border-red-500' : ''}
            />
            {errors.title && <p className="text-sm text-red-500 mt-1">{errors.title}</p>}
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Décrivez brièvement la ressource"
              rows={3}
              className={errors.description ? 'border-red-500' : ''}
            />
            {errors.description && <p className="text-sm text-red-500 mt-1">{errors.description}</p>}
          </div>

          {/* Type and Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="type">Type de ressource *</Label>
              <Select value={formData.type} onValueChange={(value) => handleInputChange('type', value)}>
                <SelectTrigger className={errors.type ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Sélectionnez le type" />
                </SelectTrigger>
                <SelectContent>
                  {resourceTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center gap-2">
                        <type.icon className="h-4 w-4" />
                        {type.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.type && <p className="text-sm text-red-500 mt-1">{errors.type}</p>}
            </div>

            <div>
              <Label htmlFor="category">Catégorie *</Label>
              <Select value={formData.category_id} onValueChange={(value) => handleInputChange('category_id', value)}>
                <SelectTrigger className={errors.category_id ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Sélectionnez la catégorie" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id.toString()}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category_id && <p className="text-sm text-red-500 mt-1">{errors.category_id}</p>}
            </div>
          </div>

          {/* URL */}
          <div>
            <Label htmlFor="url">
              URL {formData.type === 'video' ? '*' : '(optionnel pour PDFs/Templates)'}
            </Label>
            <Input
              id="url"
              type="url"
              value={formData.url}
              onChange={(e) => handleInputChange('url', e.target.value)}
              placeholder="https://example.com"
              className={errors.url ? 'border-red-500' : ''}
            />
            {errors.url && <p className="text-sm text-red-500 mt-1">{errors.url}</p>}
          </div>

          {/* File Upload */}
          {(formData.type === 'pdf' || formData.type === 'template') && (
            <div>
              <Label htmlFor="file">Fichier (optionnel si URL fournie)</Label>
              <div className="mt-1">
                <input
                  id="file"
                  type="file"
                  accept=".pdf,.zip,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label
                  htmlFor="file"
                  className={`flex items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                    formData.file ? 'border-green-300 bg-green-50' : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <div className="text-center">
                    <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600">
                      {formData.file ? formData.file.name : 'Cliquez pour sélectionner un fichier'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      PDF, ZIP, JPG, PNG (max 20MB)
                    </p>
                  </div>
                </label>
              </div>
              {errors.file && <p className="text-sm text-red-500 mt-1">{errors.file}</p>}
            </div>
          )}

          {/* Metadata */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="origin">Origine</Label>
              <Select value={formData.origin} onValueChange={(value) => handleInputChange('origin', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="international">International</SelectItem>
                  <SelectItem value="local">🇨🇲 Local</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="difficulty">Difficulté</Label>
              <Select value={formData.difficulty} onValueChange={(value) => handleInputChange('difficulty', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Débutant</SelectItem>
                  <SelectItem value="intermediate">Intermédiaire</SelectItem>
                  <SelectItem value="advanced">Avancé</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="source">Source</Label>
              <Input
                id="source"
                value={formData.source}
                onChange={(e) => handleInputChange('source', e.target.value)}
                placeholder="manual"
              />
            </div>
          </div>

          {/* Content for Articles */}
          {formData.type === 'article' && (
            <div>
              <Label htmlFor="content">Contenu de l'article</Label>
              <Textarea
                id="content"
                value={formData.content}
                onChange={(e) => handleInputChange('content', e.target.value)}
                placeholder="Entrez le contenu complet de l'article ici..."
                rows={8}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Le contenu sera affiché directement sur la plateforme pour améliorer l'expérience utilisateur.
              </p>
            </div>
          )}

          {/* Summary for Videos and Podcasts */}
          {(formData.type === 'video' || formData.type === 'podcast') && (
            <div>
              <Label htmlFor="summary">Résumé détaillé</Label>
              <Textarea
                id="summary"
                value={formData.summary}
                onChange={(e) => handleInputChange('summary', e.target.value)}
                placeholder="Décrivez ce qui sera abordé dans cette vidéo/podcast..."
                rows={4}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Ce résumé sera affiché sur la page de détail pour donner un aperçu du contenu.
              </p>
            </div>
          )}

          {/* Duration for Videos and Podcasts */}
          {(formData.type === 'video' || formData.type === 'podcast') && (
            <div>
              <Label htmlFor="duration">Durée</Label>
              <Input
                id="duration"
                value={formData.duration}
                onChange={(e) => handleInputChange('duration', e.target.value)}
                placeholder="ex: 15:30, 1h 30min, 90 minutes"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Indiquez la durée approximative du contenu.
              </p>
            </div>
          )}

          {/* Keypoints for Videos and Podcasts */}
          {(formData.type === 'video' || formData.type === 'podcast') && (
            <div>
              <Label>Points clés abordés</Label>
              <div className="space-y-2">
                {formData.keypoints.map((point, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span className="text-sm font-medium text-muted-foreground w-6">
                      {index + 1}.
                    </span>
                    <Input
                      value={point}
                      onChange={(e) => {
                        const newKeypoints = [...formData.keypoints];
                        newKeypoints[index] = e.target.value;
                        handleInputChange('keypoints', newKeypoints);
                      }}
                      placeholder={`Point clé ${index + 1}`}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const newKeypoints = formData.keypoints.filter((_, i) => i !== index);
                        handleInputChange('keypoints', newKeypoints);
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    handleInputChange('keypoints', [...formData.keypoints, '']);
                  }}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter un point clé
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Listez les principaux sujets qui seront abordés.
              </p>
            </div>
          )}

          {/* Tags */}
          <div>
            <Label>Tags</Label>
            <div className="flex gap-2 mb-2">
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={handleTagKeyPress}
                placeholder="Ajouter un tag (ex: #react)"
              />
              <Button type="button" onClick={handleAddTag} variant="outline">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.tags.map((tag, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-1">
                  {tag}
                  <X
                    className="h-3 w-3 cursor-pointer hover:text-red-500"
                    onClick={() => handleRemoveTag(tag)}
                  />
                </Badge>
              ))}
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-4 pt-4">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? 'Soumission...' : 'Soumettre la ressource'}
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Annuler
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default ResourceUploader;