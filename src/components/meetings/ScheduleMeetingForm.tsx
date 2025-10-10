import React, { useState } from 'react';
import { Calendar, Clock, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { createMeeting } from '@/api/meetings';
import type { Meeting } from '@/api/meetings';

interface UserOption {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
}

interface ScheduleMeetingFormProps {
  mentors: UserOption[];
  mentees: UserOption[];
  onMeetingCreated?: (meeting: Meeting) => void;
}

export const ScheduleMeetingForm: React.FC<ScheduleMeetingFormProps> = ({
  mentors,
  mentees,
  onMeetingCreated,
}) => {
  const [mentorId, setMentorId] = useState('');
  const [menteeId, setMenteeId] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!mentorId || !menteeId || !scheduledDate || !scheduledTime) {
      toast({
        title: 'Erreur',
        description: 'Veuillez remplir tous les champs.',
        variant: 'destructive',
      });
      return;
    }

    try {
      setIsCreating(true);

      // Combine date and time
      const scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`).toISOString();

      const meeting = await createMeeting(
        parseInt(mentorId),
        parseInt(menteeId),
        scheduledAt
      );

      toast({
        title: 'Succès',
        description: 'Le rendez-vous a été planifié avec succès.',
      });

      // Reset form
      setMentorId('');
      setMenteeId('');
      setScheduledDate('');
      setScheduledTime('');

      onMeetingCreated?.(meeting);
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de planifier le rendez-vous. Veuillez réessayer.',
        variant: 'destructive',
      });
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Mentor Selection */}
      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          <User size={16} />
          Mentor
        </Label>
        <Select
          value={mentorId}
          onChange={(e) => setMentorId(e.target.value)}
          className="w-full"
        >
          <option value="" disabled>Sélectionnez un mentor</option>
          {mentors.map(mentor => (
            <option key={mentor.id} value={mentor.id}>
              {mentor.first_name} {mentor.last_name} ({mentor.username})
            </option>
          ))}
        </Select>
      </div>

      {/* Mentee Selection */}
      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          <User size={16} />
          Mentoré
        </Label>
        <Select
          value={menteeId}
          onChange={(e) => setMenteeId(e.target.value)}
          className="w-full"
        >
          <option value="" disabled>Sélectionnez un mentoré</option>
          {mentees.map(mentee => (
            <option key={mentee.id} value={mentee.id}>
              {mentee.first_name} {mentee.last_name} ({mentee.username})
            </option>
          ))}
        </Select>
      </div>

      {/* Date Selection */}
      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          <Calendar size={16} />
          Date du rendez-vous
        </Label>
        <Input
          type="date"
          value={scheduledDate}
          onChange={(e) => setScheduledDate(e.target.value)}
          min={new Date().toISOString().split('T')[0]}
        />
      </div>

      {/* Time Selection */}
      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          <Clock size={16} />
          Heure du rendez-vous
        </Label>
        <Input
          type="time"
          value={scheduledTime}
          onChange={(e) => setScheduledTime(e.target.value)}
        />
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        className="w-full"
        disabled={isCreating}
      >
        {isCreating ? 'Planification en cours...' : 'Planifier le rendez-vous'}
      </Button>
    </form>
  );
};