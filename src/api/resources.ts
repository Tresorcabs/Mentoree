/**
 * Resources API client.
 *
 * This file provides functions to interact with the resources API endpoints.
 * Includes functions for listing, creating, updating, and downloading resources.
 */

import axios from '@/lib/axios';

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Resource {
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
  updated_at: string;
  download_url?: string;
}

export interface ResourcesResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Resource[];
}

export interface CreateResourceData {
  title: string;
  description: string;
  type: string;
  url?: string;
  file?: File;
  category_id: string;
  source?: string;
  origin?: string;
  difficulty?: string;
  tags?: string[];
  featured?: boolean;
}

export interface ValidateResourceData {
  status: 'validated' | 'rejected';
  comment?: string;
}

/**
 * List resources with optional filtering.
 */
export const listResources = async (params?: {
  q?: string;
  type?: string;
  category?: string;
  origin?: string;
  difficulty?: string;
  status?: string;
  tags?: string;
  page?: number;
  page_size?: number;
}): Promise<ResourcesResponse> => {
  const response = await axios.get('/resources/', { params });
  return response.data;
};

/**
 * Get a single resource by ID.
 */
export const getResource = async (id: number): Promise<Resource> => {
  const response = await axios.get(`/resources/${id}/`);
  return response.data;
};

/**
 * Create a new resource.
 */
export const createResource = async (data: CreateResourceData): Promise<Resource> => {
  const formData = new FormData();

  // Add basic fields
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      if (key === 'tags') {
        formData.append(key, JSON.stringify(value));
      } else if (key === 'file' && value instanceof File) {
        formData.append(key, value);
      } else if (typeof value === 'boolean') {
        formData.append(key, value.toString());
      } else {
        formData.append(key, value as string);
      }
    }
  });

  const response = await axios.post('/resources/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

/**
 * Update an existing resource.
 */
export const updateResource = async (id: number, data: Partial<CreateResourceData>): Promise<Resource> => {
  const formData = new FormData();

  // Add basic fields
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      if (key === 'tags') {
        formData.append(key, JSON.stringify(value));
      } else if (key === 'file' && value instanceof File) {
        formData.append(key, value);
      } else if (typeof value === 'boolean') {
        formData.append(key, value.toString());
      } else {
        formData.append(key, value as string);
      }
    }
  });

  const response = await axios.patch(`/resources/${id}/`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

/**
 * Delete a resource.
 */
export const deleteResource = async (id: number): Promise<void> => {
  await axios.delete(`/resources/${id}/`);
};

/**
 * Download a resource file.
 */
export const downloadResource = async (id: number): Promise<{ download_url: string; filename: string }> => {
  const response = await axios.get(`/resources/${id}/download/`);
  return response.data;
};

/**
 * Validate or reject a resource (admin only).
 */
export const validateResource = async (
  id: number,
  data: ValidateResourceData
): Promise<Resource> => {
  const response = await axios.patch(`/resources/${id}/validate/`, data);
  return response.data;
};

/**
 * Get featured resources.
 */
export const getFeaturedResources = async (): Promise<Resource[]> => {
  const response = await axios.get('/resources/featured/');
  return response.data;
};

/**
 * Get resources by type.
 */
export const getResourcesByType = async (
  type: string,
  params?: {
    q?: string;
    category?: string;
    origin?: string;
    difficulty?: string;
    tags?: string;
    page?: number;
  }
): Promise<ResourcesResponse> => {
  const response = await axios.get(`/resources/types/${type}/`, { params });
  return response.data;
};

/**
 * Get all categories.
 */
export const getCategories = async (): Promise<Category[]> => {
  const response = await axios.get('/resources/categories/');
  return response.data;
};

/**
 * Search resources with query.
 */
export const searchResources = async (query: string, params?: {
  type?: string;
  category?: string;
  page?: number;
}): Promise<ResourcesResponse> => {
  const response = await axios.get('/resources/', {
    params: { q: query, ...params }
  });
  return response.data;
};