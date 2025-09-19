import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import {
  Clock,
  CheckCircle,
  XCircle,
  MessageSquare,
  Calendar,
  Filter,
  Eye,
  User,
  UserCheck
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MentorshipRequestModal } from '@/components/mentors/MentorshipRequestModal';
import axios from '@/lib/axios';
import type { Mentor } from '@/components/mentors/MentorCard';

interface MentorshipRequest {
  id: number;
  mentor: Mentor;
  message: string;
  objectives: string;
  duration: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
  created_at: string;
  updated_at: string;
  ai_generated: boolean;
}

const statusColors = {
  pending: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  accepted: 'bg-green-500/10 text-green-500 border-green-500/20',
  rejected: 'bg-red-500/10 text-red-500 border-red-500/20',
  completed: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  cancelled: 'bg-gray-500/10 text-gray-500/20',
};

const statusLabels = {
  pending: 'En attente',
  accepted: 'Acceptée',
  rejected: 'Refusée',
  completed: 'Terminée',
  cancelled: 'Annulée',
};

const statusIcons = {
  pending: Clock,
  accepted: CheckCircle,
  rejected: XCircle,
  completed: CheckCircle,
  cancelled: XCircle,
};

const MenteeRequestsPage = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [requests, setRequests] = useState<MentorshipRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<MentorshipRequest | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showNewRequestModal, setShowNewRequestModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Redirect mentors to their appropriate page
  React.useEffect(() => {
    if (user && user.role === 'mentor') {
      navigate('/dashboard/mentor-requests');
    }
  }, [user, navigate]);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/profiles/mentorship-requests/');
        // Ensure response.data is an array
        const data = Array.isArray(response.data) ? response.data : [];
        setRequests(data);
        console.log('Fetched requests:', data); // Debug log
      } catch (error: any) {
        console.error('Error fetching requests:', error);
        console.error('Response data:', error.response?.data); // Debug log
        toast({
          title: 'Erreur',
          description: 'Impossible de charger vos demandes de mentorat.',
          variant: 'destructive',
        });
        setRequests([]); // Set empty array on error
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, [toast]);

  const handleCancelRequest = async (requestId: number) => {
    try {
      await axios.post(`/profiles/mentorship-requests/${requestId}/update_status/`, {
        status: 'cancelled',
      });

      // Update local state
      setRequests(prevRequests =>
        prevRequests.map(req =>
          req.id === requestId ? { ...req, status: 'cancelled' } : req
        )
      );

      toast({
        title: 'Succès',
        description: 'Votre demande a été annulée.',
      });
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible d\'annuler la demande.',
        variant: 'destructive',
      });
    }
  };

  const handleMarkCompleted = async (requestId: number) => {
    try {
      await axios.post(`/profiles/mentorship-requests/${requestId}/update_status/`, {
        status: 'completed',
      });

      // Update local state
      setRequests(prevRequests =>
        prevRequests.map(req =>
          req.id === requestId ? { ...req, status: 'completed' } : req
        )
      );

      toast({
        title: 'Succès',
        description: 'Le mentorat a été marqué comme terminé.',
      });
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de marquer le mentorat comme terminé.',
        variant: 'destructive',
      });
    }
  };

  const openDetailsModal = (request: MentorshipRequest) => {
    setSelectedRequest(request);
    setShowDetailsModal(true);
  };

  const filteredRequests = (Array.isArray(requests) ? requests : []).filter(request => {
    const matchesSearch =
      request.mentor.user.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.mentor.user.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (request.objectives && request.objectives.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = filterStatus === 'all' || request.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const pendingRequests = filteredRequests.filter(r => r.status === 'pending');
  const activeRequests = filteredRequests.filter(r => r.status === 'accepted');
  const pastRequests = filteredRequests.filter(r =>
    ['completed', 'rejected', 'cancelled'].includes(r.status)
  );

  const renderRequestCard = (request: MentorshipRequest) => {
    const StatusIcon = statusIcons[request.status];

    return (
      <Card key={request.id} className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <img
                src={request.mentor.user.profile_picture || '/default-avatar.png'}
                alt={`${request.mentor.user.first_name} ${request.mentor.user.last_name}`}
                className="w-12 h-12 rounded-full border-2 border-primary/20"
              />
              <div>
                <h3 className="font-semibold text-lg">
                  {request.mentor.user.first_name} {request.mentor.user.last_name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {request.mentor.expertise && request.mentor.expertise.length > 0 ? request.mentor.expertise[0] : 'Non spécifié'}
                </p>
              </div>
            </div>
            <Badge variant="outline" className={statusColors[request.status]}>
              <StatusIcon className="mr-1 h-3 w-3" />
              {statusLabels[request.status]}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>Envoyée le {new Date(request.created_at).toLocaleDateString()}</span>
            </div>
            {request.duration && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>Durée souhaitée: {request.duration}</span>
              </div>
            )}
          </div>

          {request.objectives && (
            <div>
              <h4 className="font-medium text-sm mb-1">Objectifs:</h4>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {request.objectives}
              </p>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/mentors/${request.mentor.id}`)}
              >
                <UserCheck className="mr-1 h-3 w-3" />
                Voir profil
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => openDetailsModal(request)}
              >
                <Eye className="mr-1 h-3 w-3" />
                Détails
              </Button>

              {request.status === 'pending' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCancelRequest(request.id)}
                >
                  <XCircle className="mr-1 h-3 w-3" />
                  Annuler
                </Button>
              )}

              {request.status === 'accepted' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleMarkCompleted(request.id)}
                >
                  <CheckCircle className="mr-1 h-3 w-3" />
                  Terminer
                </Button>
              )}
            </div>

            <div className="text-xs text-muted-foreground">
              {request.ai_generated && (
                <span className="inline-flex items-center gap-1">
                  🤖 IA
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold">Mes demandes de mentorat</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4 animate-pulse">
                  <div className="w-12 h-12 bg-muted rounded-full" />
                  <div className="space-y-2">
                    <div className="h-4 w-32 bg-muted rounded" />
                    <div className="h-3 w-24 bg-muted rounded" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">Mes demandes de mentorat</h2>
          <p className="text-muted-foreground">
            Gérez vos demandes de mentorat et suivez leur statut
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Input
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-[250px]"
          />
          <Button
            variant="outline"
            size="icon"
            onClick={() => setShowNewRequestModal(true)}
          >
            <User className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Tabs defaultValue="active" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="active" className="flex items-center gap-2">
            <CheckCircle size={16} />
            <span>En cours ({activeRequests.length})</span>
          </TabsTrigger>
          <TabsTrigger value="pending" className="flex items-center gap-2">
            <Clock size={16} />
            <span>En attente ({pendingRequests.length})</span>
          </TabsTrigger>
          <TabsTrigger value="past" className="flex items-center gap-2">
            <Calendar size={16} />
            <span>Historique ({pastRequests.length})</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {activeRequests.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center text-muted-foreground">
                <CheckCircle className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">Aucun mentorat en cours</h3>
                <p className="text-sm">
                  Vous n'avez pas de demandes de mentorat acceptées pour le moment.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeRequests.map(renderRequestCard)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="pending" className="space-y-4">
          {pendingRequests.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center text-muted-foreground">
                <Clock className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">Aucune demande en attente</h3>
                <p className="text-sm">
                  Vous n'avez pas de demandes de mentorat en attente de réponse.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pendingRequests.map(renderRequestCard)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="past" className="space-y-4">
          {pastRequests.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center text-muted-foreground">
                <Calendar className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">Aucun historique</h3>
                <p className="text-sm">
                  Vous n'avez pas encore d'historique de demandes de mentorat.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pastRequests.map(renderRequestCard)}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Request Details Modal */}
      <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Détails de la demande</DialogTitle>
            <DialogDescription>
              Demande envoyée à {selectedRequest?.mentor.user.first_name} {selectedRequest?.mentor.user.last_name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-4 mb-4">
              <img
                src={selectedRequest?.mentor.user.profile_picture || '/default-avatar.png'}
                alt={`${selectedRequest?.mentor.user.first_name} ${selectedRequest?.mentor.user.last_name}`}
                className="w-16 h-16 rounded-full border-2 border-primary/20"
              />
              <div>
                <h3 className="font-medium text-lg">
                  {selectedRequest?.mentor.user.first_name} {selectedRequest?.mentor.user.last_name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  @{selectedRequest?.mentor.user.username}
                </p>
                <p className="text-sm text-muted-foreground">
                  {selectedRequest?.mentor.expertise && selectedRequest.mentor.expertise.length > 0 ? selectedRequest.mentor.expertise[0] : 'Non spécifié'}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Statut</label>
                <div className="mt-1">
                  <Badge variant="outline" className={selectedRequest ? statusColors[selectedRequest.status] : ''}>
                    {selectedRequest ? statusLabels[selectedRequest.status] : ''}
                  </Badge>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Date d'envoi</label>
                <p className="text-sm mt-1">
                  {selectedRequest ? new Date(selectedRequest.created_at).toLocaleString() : ''}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium">Durée souhaitée</label>
                <p className="text-sm mt-1">
                  {selectedRequest?.duration || 'Non spécifié'}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium">Objectifs</label>
                <p className="text-sm mt-1 whitespace-pre-line">
                  {selectedRequest?.objectives || 'Non spécifié'}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium">Lettre de motivation</label>
                <p className="text-sm mt-1 whitespace-pre-line">
                  {selectedRequest?.message}
                </p>
              </div>

              {selectedRequest?.ai_generated && (
                <div className="flex items-center gap-2 p-2 bg-blue-50 dark:bg-blue-950/20 rounded-md">
                  <span className="text-blue-600 dark:text-blue-400">🤖</span>
                  <span className="text-sm text-blue-600 dark:text-blue-400">
                    Cette lettre a été générée avec l'aide de l'IA
                  </span>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetailsModal(false)}>
              Fermer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* New Request Modal */}
      <MentorshipRequestModal
        mentor={null}
        isOpen={showNewRequestModal}
        onClose={() => setShowNewRequestModal(false)}
      />
    </div>
  );
};

export default MenteeRequestsPage;