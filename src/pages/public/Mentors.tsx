'use client'

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { MentorCard } from '@/components/mentors/MentorCard';
import { FilterBar } from '@/components/mentors/FilterBar';
import { MentorshipRequestModal } from '@/components/mentors/MentorshipRequestModal';
import { useDebounce } from '@/hooks/use-debounce';
import api from '@/lib/axios';

interface Mentor {
  id: number;
  user: {
    username: string;
    first_name: string;
    last_name: string;
    profile_picture: string;
    bio: string;
    city: string;
  };
  expertise: string[];
  years_of_experience: number;
  average_rating: number | any[]; // Can be a number or an array from backend
  total_reviews: number;
  location: string;
  hourly_rate: number;
  is_featured: boolean;
  is_new: boolean;
}

const Mentors = () => {
  const navigate = useNavigate();
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalMentors, setTotalMentors] = useState(0);

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedPriceRange, setSelectedPriceRange] = useState('');
  const [selectedExperience, setSelectedExperience] = useState('');
  const [sortBy, setSortBy] = useState('relevance');

  // Modal state
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [showRequestModal, setShowRequestModal] = useState(false);

  // Debounce search term to prevent too many API calls
  const debouncedSearch = useDebounce(searchTerm, 400);

  const fetchMentors = async () => {
    try {
      setLoading(true);

      const response = await api.get('/profiles/mentors/', {
        params: {
          page: page.toString(),
          search: debouncedSearch,
          domain: selectedDomain,
          city: selectedCity,
          price_range: selectedPriceRange,
          experience: selectedExperience,
          ordering: sortBy
        }
      });

      const data = response.data;

      // Handle both paginated and non-paginated responses
      if (data.results && Array.isArray(data.results)) {
        // Paginated response
        setMentors(data.results);
        setTotalPages(Math.ceil(data.count / 10));
        setTotalMentors(data.count);
      } else if (Array.isArray(data)) {
        // Non-paginated response (direct array)
        setMentors(data);
        setTotalPages(1);
        setTotalMentors(data.length);
      } else {
        // Unexpected response format
        console.error('Unexpected response format:', data);
        setMentors([]);
        setTotalPages(1);
        setTotalMentors(0);
      }
    } catch (error) {
      console.error('Error fetching mentors:', error);
      setMentors([]);
      setTotalPages(1);
      setTotalMentors(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMentors();
  }, [page, debouncedSearch, selectedDomain, selectedCity, selectedPriceRange, selectedExperience, sortBy]);

  const handleContactMentor = (mentorId: number) => {
    const mentor = mentors.find(m => m.id === mentorId);
    if (mentor) {
      setSelectedMentor(mentor);
      setShowRequestModal(true);
    }
  };

  const handleViewProfile = (mentorId: number) => {
    navigate(`/mentors/${mentorId}`);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedDomain('');
    setSelectedCity('');
    setSelectedPriceRange('');
    setSelectedExperience('');
    setSortBy('relevance');
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Nos Mentors</h1>
          <p className="text-muted-foreground">
            Découvrez des experts prêts à vous accompagner dans votre développement professionnel.
          </p>
        </div>

        {/* Filters */}
        <FilterBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          selectedDomain={selectedDomain}
          onDomainChange={setSelectedDomain}
          selectedCity={selectedCity}
          onCityChange={setSelectedCity}
          selectedPriceRange={selectedPriceRange}
          onPriceRangeChange={setSelectedPriceRange}
          selectedExperience={selectedExperience}
          onExperienceChange={setSelectedExperience}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onClearFilters={clearFilters}
          totalMentors={totalMentors}
        />

        {/* Mentors Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            // Show skeleton loading cards
            [...Array(6)].map((_, index) => (
              <MentorCard key={index} mentor={null} loading={true} />
            ))
          ) : (
            mentors.map(mentor => (
              <MentorCard
                key={mentor.id}
                mentor={mentor}
                onContact={handleContactMentor}
                onViewProfile={handleViewProfile}
              />
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-12">
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 border border-border rounded-lg hover:bg-primary/5 transition-colors disabled:opacity-50"
              >
                Précédent
              </button>
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`px-4 py-2 rounded-lg ${
                    page === i + 1
                      ? 'bg-primary text-primary-foreground'
                      : 'border border-border hover:bg-primary/5'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 border border-border rounded-lg hover:bg-primary/5 transition-colors disabled:opacity-50"
              >
                Suivant
              </button>
            </div>
          </div>
        )}
      </div>

      <Footer />

      {/* Mentorship Request Modal */}
      <MentorshipRequestModal
        mentor={selectedMentor}
        isOpen={showRequestModal}
        onClose={() => {
          setShowRequestModal(false);
          setSelectedMentor(null);
        }}
      />
    </div>
  );
};

export default Mentors;
