import React, { useState } from 'react';
import { Wand2, Clock, Target, FileText } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import axios from '@/lib/axios';
import type { Mentor } from './MentorCard';

interface MentorshipRequestModalProps {
  mentor: Mentor | null;
  isOpen: boolean;
  onClose: () => void;
}

export const MentorshipRequestModal: React.FC<MentorshipRequestModalProps> = ({
  mentor,
  isOpen,
  onClose,
}) => {
  const [message, setMessage] = useState('');
  const [objectives, setObjectives] = useState('');
  const [duration, setDuration] = useState('');
  const [context, setContext] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const { toast } = useToast();

  if (!mentor) return null;

  const durationOptions = [
    { value: '1-3 months', label: '1-3 mois' },
    { value: '3-6 months', label: '3-6 mois' },
    { value: '6-12 months', label: '6-12 mois' },
    { value: 'more than 12 months', label: 'Plus de 12 mois' },
    { value: 'not sure', label: 'Je ne sais pas encore' },
  ];

  const generateMessage = async () => {
    try {
      setIsGenerating(true);
      
      // Create a more detailed prompt based on user input
      const prompt = `Generate a personalized mentorship request message for a mentor named ${mentor.user.first_name} ${mentor.user.last_name}
      with the following expertise: ${mentor?.expertise?.join(', ')}.
      ${context ? `My background/context: ${context}.` : ''}
      ${objectives ? `My objectives for this mentorship are: ${objectives}.` : 'Include my desire to learn from their experience.'}
      ${duration ? `I'm looking for a mentorship of approximately ${duration}.` : ''}
      Make the message professional, respectful, and specific to the mentor's expertise.`;

      // In a real implementation, this would call an AI service
      // For now, we'll simulate a response
      setTimeout(() => {
        const generatedMessage = `Cher/Chère ${mentor.user.first_name} ${mentor.user.last_name},

Je me permets de vous contacter car votre expertise en ${mentor?.expertise?.join(', ')} correspond parfaitement à mes aspirations professionnelles. ${context ? context + ' ' : ''}

${objectives ? objectives : "J'aimerais bénéficier de votre expérience et de vos conseils pour développer mes compétences dans ce domaine."}

${duration ? `J'envisage un mentorat d'une durée de ${duration}, si cela vous convient.` : "Je suis flexible concernant la durée et la fréquence de nos échanges."}

Je serais ravi(e) de discuter plus en détail de cette opportunité de mentorat et de la façon dont nous pourrions collaborer.

Cordialement,
[Votre nom]`;

        setMessage(generatedMessage);
        setIsGenerating(false);
      }, 1500);
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de générer le message. Veuillez réessayer.',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = async () => {
    if (!message.trim()) {
      toast({
        title: 'Erreur',
        description: 'Veuillez écrire une lettre de motivation.',
        variant: 'destructive',
      });
      return;
    }

    try {
      setIsSending(true);
      await axios.post('/profiles/mentorship-requests/', {
        mentor_id: mentor.id,
        message,
        objectives,
        duration,
        ai_generated: isGenerating,
      });

      toast({
        title: 'Succès',
        description: 'Votre demande a été envoyée avec succès.',
      });
      onClose();
    } catch (error) {
      toast({
        title: 'Erreur',
        description:
          'Impossible d\'envoyer la demande. Veuillez réessayer.',
        variant: 'destructive',
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Demande de mentorat</DialogTitle>
          <DialogDescription>
            Envoyez une demande de mentorat à{' '}
            <span className="font-medium text-foreground">
              {mentor.user.first_name} {mentor.user.last_name}
            </span>
            . Expliquez vos objectifs et ce que vous souhaitez apprendre.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Objectives */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Target size={16} />
              Objectifs du mentorat
            </Label>
            <Textarea
              value={objectives}
              onChange={(e) => setObjectives(e.target.value)}
              placeholder="Décrivez ce que vous souhaitez accomplir grâce à ce mentorat..."
              className="min-h-[80px]"
            />
          </div>
          
          {/* Duration */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Clock size={16} />
              Durée souhaitée
            </Label>
            <Select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full"
            >
              <option value="" disabled>Sélectionnez une durée</option>
              {durationOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
          
          {/* AI Generation Context */}
          <div className="space-y-2 border-t pt-4">
            <Label className="flex items-center gap-2">
              <Wand2 size={16} />
              Contexte pour la génération IA (optionnel)
            </Label>
            <Textarea
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Donnez un peu de contexte sur vous pour personnaliser la lettre générée..."
              className="min-h-[60px]"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={generateMessage}
              disabled={isGenerating}
              className="flex items-center gap-2 w-full"
            >
              <Wand2 size={16} />
              {isGenerating ? 'Génération en cours...' : 'Générer une lettre de motivation'}
            </Button>
          </div>
          
          {/* Motivation Letter */}
          <div className="space-y-2 border-t pt-4">
            <Label className="flex items-center gap-2">
              <FileText size={16} />
              Lettre de motivation
            </Label>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Écrivez votre lettre de motivation ici..."
              className="min-h-[200px]"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSending}>
            Annuler
          </Button>
          <Button onClick={handleSubmit} disabled={isSending}>
            {isSending ? 'Envoi...' : 'Envoyer la demande'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};