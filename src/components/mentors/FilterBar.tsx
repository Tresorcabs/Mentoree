import React from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../registry/new-york-v4/ui/select';

export interface FilterBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedDomain: string;
  onDomainChange: (value: string) => void;
  selectedCity: string;
  onCityChange: (value: string) => void;
  selectedPriceRange: string;
  onPriceRangeChange: (value: string) => void;
  selectedExperience: string;
  onExperienceChange: (value: string) => void;
  sortBy: string;
  onSortChange: (value: string) => void;
  onClearFilters: () => void;
  totalMentors: number;
}

const domains = [
  { value: 'all-domains', label: 'Tous les domaines' },
  { value: 'dev', label: 'Développement Web' },
  { value: 'data', label: 'Data Science' },
  { value: 'design', label: 'Design UX/UI' },
  { value: 'marketing', label: 'Marketing Digital' },
  { value: 'finance', label: 'Finance' },
  { value: 'leadership', label: 'Leadership' },
  { value: 'hr', label: 'Ressources Humaines' }
];

const cities = [
  { value: 'all-cities', label: 'Toutes les villes' },
  { value: 'yaounde', label: 'Yaoundé' },
  { value: 'douala', label: 'Douala' },
  { value: 'bamenda', label: 'Bamenda' },
  { value: 'bafoussam', label: 'Bafoussam' },
  { value: 'garoua', label: 'Garoua' },
  { value: 'maroua', label: 'Maroua' }
];

const priceRanges = [
  { value: 'all-prices', label: 'Tous les prix' },
  { value: '0-30', label: '0-30€/h' },
  { value: '30-50', label: '30-50€/h' },
  { value: '50-70', label: '50-70€/h' },
  { value: '70+', label: '70€+/h' }
];

const experienceRanges = [
  { value: 'all-experience', label: 'Toute expérience' },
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

export const FilterBar: React.FC<FilterBarProps> = ({
  searchTerm,
  onSearchChange,
  selectedDomain,
  onDomainChange,
  selectedCity,
  onCityChange,
  selectedPriceRange,
  onPriceRangeChange,
  selectedExperience,
  onExperienceChange,
  sortBy,
  onSortChange,
  onClearFilters,
  totalMentors
}) => {
  // Convert "all-*" values to empty strings for parent component
  const handleDomainChange = (value: string) => {
    onDomainChange(value === 'all-domains' ? '' : value);
  };

  const handleCityChange = (value: string) => {
    onCityChange(value === 'all-cities' ? '' : value);
  };

  const handlePriceRangeChange = (value: string) => {
    onPriceRangeChange(value === 'all-prices' ? '' : value);
  };

  const handleExperienceChange = (value: string) => {
    onExperienceChange(value === 'all-experience' ? '' : value);
  };

  // Convert empty strings to "all-*" values for Radix Select
  const getDomainValue = () => selectedDomain === '' ? 'all-domains' : selectedDomain;
  const getCityValue = () => selectedCity === '' ? 'all-cities' : selectedCity;
  const getPriceRangeValue = () => selectedPriceRange === '' ? 'all-prices' : selectedPriceRange;
  const getExperienceValue = () => selectedExperience === '' ? 'all-experience' : selectedExperience;
  return (
    <Card className="bg-card border border-border rounded-xl p-6 mb-8">
      <div className="flex items-center gap-2 mb-4">
        <SlidersHorizontal size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Filtres</h2>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
          <Input
            type="text"
            placeholder="Rechercher un mentor..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Filter Selects */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-4">
        <Select value={getDomainValue()} onValueChange={handleDomainChange}>
          <SelectTrigger>
            <SelectValue placeholder="Tous les domaines" />
          </SelectTrigger>
          <SelectContent>
            {domains.map(domain => (
              <SelectItem key={domain.value} value={domain.value}>{domain.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={getCityValue()} onValueChange={handleCityChange}>
          <SelectTrigger>
            <SelectValue placeholder="Toutes les villes" />
          </SelectTrigger>
          <SelectContent>
            {cities.map(city => (
              <SelectItem key={city.value} value={city.value}>{city.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={getPriceRangeValue()} onValueChange={handlePriceRangeChange}>
          <SelectTrigger>
            <SelectValue placeholder="Tous les prix" />
          </SelectTrigger>
          <SelectContent>
            {priceRanges.map(range => (
              <SelectItem key={range.value} value={range.value}>{range.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={getExperienceValue()} onValueChange={handleExperienceChange}>
          <SelectTrigger>
            <SelectValue placeholder="Toute expérience" />
          </SelectTrigger>
          <SelectContent>
            {experienceRanges.map(exp => (
              <SelectItem key={exp.value} value={exp.value}>{exp.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sortBy} onValueChange={onSortChange}>
          <SelectTrigger>
            <SelectValue placeholder="Trier par" />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map(option => (
              <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Clear Filters Button */}
      <div className="flex justify-between items-center">
        <Button
          variant="ghost"
          onClick={onClearFilters}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          Effacer tous les filtres
        </Button>
        <p className="text-sm text-muted-foreground">{totalMentors} mentors trouvés</p>
      </div>
    </Card>
  );
};