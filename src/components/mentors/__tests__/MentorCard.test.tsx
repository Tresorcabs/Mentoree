import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/extend-expect';
import { MentorCard } from '../MentorCard';

const mockMentor = {
  id: 1,
  user: {
    username: 'mentor1',
    first_name: 'John',
    last_name: 'Doe',
    profile_picture: 'https://example.com/avatar.jpg',
    bio: 'Experienced mentor in Python and Django.',
  },
  expertise: ['Python', 'Django'],
  years_of_experience: 5,
  average_rating: 4.5,
  total_reviews: 20,
  location: 'Yaoundé',
  hourly_rate: 50,
  is_featured: true,
  is_new: false,
};

test('renders mentor card with correct information', () => {
  render(<MentorCard mentor={mockMentor} />);

  expect(screen.getByText('John Doe')).toBeInTheDocument();
  expect(screen.getByText('Python')).toBeInTheDocument();
  expect(screen.getByText('5 ans')).toBeInTheDocument();
  expect(screen.getByText('Yaoundé')).toBeInTheDocument();
  expect(screen.getByText('50€/h')).toBeInTheDocument();
  expect(screen.getByText('(4.5) • 20 avis')).toBeInTheDocument();
  expect(screen.getByText('Experienced mentor in Python and Django.')).toBeInTheDocument();
  expect(screen.getByText('Top Mentor')).toBeInTheDocument();
});

test('renders loading state correctly', () => {
  render(<MentorCard loading={true} />);

  expect(screen.getAllByRole('status')).toHaveLength(1);
  expect(screen.getAllByRole('status')[0]).toHaveClass('animate-pulse');
});