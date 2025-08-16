'use client'

import React, { useState } from 'react';
//import { Link } from 'react-router-dom';
import { Star, MapPin, Clock, Search, SlidersHorizontal } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

const AnimatedButton = ({ children, variant = 'primary', className = '', size = 'default', ...props }: {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  className?: string;
  size?: 'default' | 'sm';
  [key: string]: any;
}) => {
  const sizeClasses = size === 'sm' ? 'px-4 py-2 text-xs' : 'px-6 py-3 text-sm';
  
  return (
    <button 
      className={`group/button relative flex justify-center items-center overflow-hidden rounded-lg font-medium transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-lg cursor-pointer ${
        variant === 'primary' 
          ? 'bg-primary text-primary-foreground hover:shadow-primary/25' 
          : 'bg-secondary border-2 border-border text-foreground hover:border-primary hover:bg-primary/5'
      } ${sizeClasses} ${className}`}
      {...props}
    >
      <span className="px-2 py-1 relative z-10">{children}</span>
      <div className="absolute inset-0 flex h-full w-full justify-center [transform:skew(-13deg)_translateX(-100%)] group-hover/button:duration-1000 group-hover/button:[transform:skew(-13deg)_translateX(100%)]">
        <div className="relative h-full w-8 bg-white/20" />
      </div>
    </button>
  );
};

const MentorCard = ({ mentor }: { mentor: any }) => {
  return (
    <div className="relative bg-card border-2 border-border rounded-xl p-6 transition-all duration-300 hover:border-primary/50 hover:shadow-lg">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center overflow-hidden">
          <img src={mentor.image} alt={mentor.name} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-foreground">{mentor.name}</h3>
          <p className="text-sm text-muted-foreground">{mentor.role}</p>
          <div className="flex items-center gap-1 mt-1">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={14} className={i < mentor.rating ? 'text-yellow-400 fill-current' : 'text-muted-foreground'} />
            ))}
            <span className="text-xs text-muted-foreground ml-1">({mentor.rating}.0)</span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium text-foreground">{mentor.price}€/h</p>
          <p className="text-xs text-muted-foreground">À partir de</p>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <MapPin size={14} />
          <span>{mentor.city}</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock size={14} />
          <span>{mentor.experience} ans</span>
        </div>
      </div>

      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{mentor.bio}</p>

      <div className="flex flex-wrap gap-2 mb-4">
        {mentor.expertise.slice(0, 4).map((skill: string, index: number) => (
          <span key={index} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs border border-primary/20">
            {skill}
          </span>
        ))}
      </div>

      <div className="flex gap-2">
        <AnimatedButton variant="secondary" className="flex-1" size="sm">
          Voir le profil
        </AnimatedButton>
        <AnimatedButton className="flex-1" size="sm">
          Contacter
        </AnimatedButton>
      </div>
    </div>
  );
};

const Mentors = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedPriceRange, setSelectedPriceRange] = useState('');
  const [selectedExperience, setSelectedExperience] = useState('');
  const [sortBy, setSortBy] = useState('relevance');

  const domains = [
    { value: '', label: 'Tous les domaines' },
    { value: 'dev', label: 'Développement Web' },
    { value: 'data', label: 'Data Science' },
    { value: 'design', label: 'Design UX/UI' },
    { value: 'marketing', label: 'Marketing Digital' },
    { value: 'finance', label: 'Finance' },
    { value: 'leadership', label: 'Leadership' },
    { value: 'hr', label: 'Ressources Humaines' }
  ];

  const cities = [
    { value: '', label: 'Toutes les villes' },
    { value: 'yaounde', label: 'Yaoundé' },
    { value: 'douala', label: 'Douala' },
    { value: 'bamenda', label: 'Bamenda' },
    { value: 'bafoussam', label: 'Bafoussam' },
    { value: 'garoua', label: 'Garoua' },
    { value: 'maroua', label: 'Maroua' }
  ];

  const priceRanges = [
    { value: '', label: 'Tous les prix' },
    { value: '0-30', label: '0-30€/h' },
    { value: '30-50', label: '30-50€/h' },
    { value: '50-70', label: '50-70€/h' },
    { value: '70+', label: '70€+/h' }
  ];

  const experienceRanges = [
    { value: '', label: 'Toute expérience' },
    { value: '0-3', label: '0-3 ans' },
    { value: '3-7', label: '3-7 ans' },
    { value: '7-12', label: '7-12 ans' },
    { value: '12+', label: '12+ ans' }
  ];

  const sortOptions = [
    { value: 'relevance', label: 'Pertinence' },
    { value: 'price-asc', label: 'Prix croissant' },
    { value: 'price-desc', label: 'Prix décroissant' },
    { value: 'rating', label: 'Mieux notés' },
    { value: 'experience', label: 'Plus expérimentés' }
  ];

  const mentors = [
    {
      id: 1,
      name: "Marie Dubois",
      role: "Senior Developer",
      expertise: ["React", "Node.js", "TypeScript", "GraphQL"],
      image: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
      rating: 5,
      price: 45,
      city: "Yaoundé",
      experience: 8,
      bio: "Développeuse full-stack passionnée avec 8 ans d'expérience dans la création d'applications web modernes."
    },
    {
      id: 2,
      name: "Jean Kamga",
      role: "Product Manager",
      expertise: ["Strategy", "Leadership", "Agile", "Analytics"],
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
      rating: 5,
      price: 60,
      city: "Douala",
      experience: 12,
      bio: "Product Manager expérimenté spécialisé dans la stratégie produit et le leadership d'équipe."
    },
    {
      id: 3,
      name: "Sarah Chen",
      role: "UX Designer",
      expertise: ["Design", "Figma", "Research", "Prototyping"],
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
      rating: 4,
      price: 40,
      city: "Yaoundé",
      experience: 6,
      bio: "Designer UX/UI créative spécialisée dans l'expérience utilisateur et le design thinking."
    },
    {
      id: 4,
      name: "Paul Nkomo",
      role: "Data Scientist",
      expertise: ["Python", "ML", "Analytics", "AI"],
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
      rating: 5,
      price: 55,
      city: "Douala",
      experience: 7,
      bio: "Data Scientist expert en machine learning et intelligence artificielle pour les entreprises."
    },
    {
      id: 5,
      name: "Aminata Diallo",
      role: "Marketing Director",
      expertise: ["Digital Marketing", "Brand Strategy", "SEO", "Social Media"],
      image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=face",
      rating: 5,
      price: 50,
      city: "Bamenda",
      experience: 10,
      bio: "Directrice marketing digitale avec une expertise en stratégie de marque et croissance."
    },
    {
      id: 6,
      name: "David Mbarga",
      role: "Software Architect",
      expertise: ["Cloud", "Microservices", "DevOps", "AWS"],
      image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop&crop=face",
      rating: 4,
      price: 65,
      city: "Yaoundé",
      experience: 15,
      bio: "Architecte logiciel senior spécialisé dans les architectures cloud et microservices."
    },
    {
      id: 7,
      name: "Fatima Ouedraogo",
      role: "Finance Manager",
      expertise: ["Investment", "Budget", "Analysis", "Risk Management"],
      image: "https://images.unsplash.com/photo-1551836022-deb4988cc6c0?w=150&h=150&fit=crop&crop=face",
      rating: 5,
      price: 45,
      city: "Douala",
      experience: 9,
      bio: "Gestionnaire financière experte en investissement et analyse des risques financiers."
    },
    {
      id: 8,
      name: "Alexandre Tagne",
      role: "Startup Founder",
      expertise: ["Entrepreneurship", "Fundraising", "Innovation", "Business Development"],
      image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop&crop=face",
      rating: 4,
      price: 70,
      city: "Bafoussam",
      experience: 11,
      bio: "Entrepreneur serial et fondateur de startup avec plusieurs levées de fonds réussies."
    },
    {
      id: 9,
      name: "Nadège Fotso",
      role: "HR Director",
      expertise: ["Recruitment", "Team Building", "Leadership", "Talent Management"],
      image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face",
      rating: 5,
      price: 42,
      city: "Yaoundé",
      experience: 8,
      bio: "Directrice RH passionnée par le développement des talents et la gestion d'équipe."
    }
  ];

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedDomain('');
    setSelectedCity('');
    setSelectedPriceRange('');
    setSelectedExperience('');
    setSortBy('relevance');
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Nos Mentors</h1>
          <p className="text-muted-foreground">Découvrez des experts prêts à vous accompagner dans votre développement professionnel.</p>
        </div>

        {/* Horizontal Filters */}
        <div className="bg-card border border-border rounded-xl p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <SlidersHorizontal size={20} className="text-primary" />
            <h2 className="text-lg font-semibold text-foreground">Filtres</h2>
          </div>

          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
              <input
                type="text"
                placeholder="Rechercher un mentor..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:border-primary outline-none transition-colors"
              />
            </div>
          </div>

          {/* Filter Selects */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-4">
            <select
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value)}
              className="px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:border-primary outline-none transition-colors"
            >
              {domains.map(domain => (
                <option key={domain.value} value={domain.value}>{domain.label}</option>
              ))}
            </select>

            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:border-primary outline-none transition-colors"
            >
              {cities.map(city => (
                <option key={city.value} value={city.value}>{city.label}</option>
              ))}
            </select>

            <select
              value={selectedPriceRange}
              onChange={(e) => setSelectedPriceRange(e.target.value)}
              className="px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:border-primary outline-none transition-colors"
            >
              {priceRanges.map(range => (
                <option key={range.value} value={range.value}>{range.label}</option>
              ))}
            </select>

            <select
              value={selectedExperience}
              onChange={(e) => setSelectedExperience(e.target.value)}
              className="px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:border-primary outline-none transition-colors"
            >
              {experienceRanges.map(exp => (
                <option key={exp.value} value={exp.value}>{exp.label}</option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:border-primary outline-none transition-colors"
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>

          {/* Clear Filters Button */}
          <div className="flex justify-between items-center">
            <button
              onClick={clearFilters}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Effacer tous les filtres
            </button>
            <p className="text-sm text-muted-foreground">{mentors.length} mentors trouvés</p>
          </div>
        </div>

        {/* Mentors Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mentors.map(mentor => (
            <MentorCard key={mentor.id} mentor={mentor} />
          ))}
        </div>

        {/* Pagination */}
        <div className="flex justify-center mt-12">
          <div className="flex gap-2">
            <button className="px-4 py-2 border border-border rounded-lg hover:bg-primary/5 transition-colors">Précédent</button>
            <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg">1</button>
            <button className="px-4 py-2 border border-border rounded-lg hover:bg-primary/5 transition-colors">2</button>
            <button className="px-4 py-2 border border-border rounded-lg hover:bg-primary/5 transition-colors">3</button>
            <button className="px-4 py-2 border border-border rounded-lg hover:bg-primary/5 transition-colors">Suivant</button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Mentors;
