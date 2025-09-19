import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle,
  XCircle,
  MoreHorizontal,
  Eye,
  MessageSquare,
  Calendar,
  Clock,
  Filter,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import axios from '@/lib/axios';
import type { Mentor } from '@/components/mentors/MentorCard';

interface MentorshipRequest {
  id: number;
  mentee: {
    id: number;
    user: {
      id: number;
      username: string;
      first_name: string;
      last_name: string;
      profile_picture: string;
      bio: string;
    };
  };
  message: string;
  objectives: string;
  duration: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
  created_at: string;
  updated_at: string;
}

const statusColors = {
  pending: 'bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20',
  accepted: 'bg-green-500/10 text-green-500 hover:bg-green-500/20',
  rejected: 'bg-red-500/10 text-red-500 hover:bg-red-500/20',
  completed: 'bg-blue-500/10 text-blue-500 hover:bg-blue-500/20',
  cancelled: 'bg-gray-500/10 text-gray-500 hover:bg-gray-500/20',
};

const statusLabels = {
  pending: 'En attente',
  accepted: 'Acceptée',
  rejected: 'Refusée',
  completed: 'Terminée',
  cancelled: 'Annulée',
};

const MentorRequestsPage = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [requests, setRequests] = useState<MentorshipRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<MentorshipRequest | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [message, setMessage] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Redirect mentees to their appropriate page
  React.useEffect(() => {
    if (user && user.role !== 'mentor') {
      navigate('/dashboard/mentee-requests');
    }
  }, [user, navigate]);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/profiles/mentorship-requests/mentor_requests/');
        // Ensure response.data is an array
        setRequests(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error('Error fetching requests:', error);
        toast({
          title: 'Erreur',
          description: 'Impossible de charger les demandes de mentorat.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, [toast]);

  const handleStatusUpdate = async (requestId: number, newStatus: MentorshipRequest['status']) => {
    try {
      setIsUpdating(true);
      await axios.post(`/profiles/mentorship-requests/${requestId}/update_status/`, {
        status: newStatus,
      });

      // Update local state
      setRequests(prevRequests => 
        prevRequests.map(req => 
          req.id === requestId ? { ...req, status: newStatus } : req
        )
      );

      toast({
        title: 'Succès',
        description: 'Le statut de la demande a été mis à jour.',
      });
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de mettre à jour le statut.',
        variant: 'destructive',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSendMessage = async () => {
    if (!selectedRequest || !message.trim()) return;

    try {
      setIsUpdating(true);
      await axios.post(`/profiles/mentorship-requests/${selectedRequest.id}/send_message/`, {
        message,
      });

      toast({
        title: 'Succès',
        description: 'Votre message a été envoyé.',
      });
      setMessage('');
      setShowMessageModal(false);
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible d\'envoyer le message.',
        variant: 'destructive',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const openDetailsModal = (request: MentorshipRequest) => {
    setSelectedRequest(request);
    setShowDetailsModal(true);
  };

  const openMessageModal = (request: MentorshipRequest) => {
    setSelectedRequest(request);
    setShowMessageModal(true);
  };

  const filteredRequests = (Array.isArray(requests) ? requests : []).filter(request => {
    const matchesSearch =
      request.mentee.user.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.mentee.user.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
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

  if (loading) {
    return (
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Demandes de mentorat</CardTitle>
            <CardDescription>Chargement des demandes...</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[400px] flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const renderRequestsTable = (requestsList: MentorshipRequest[]) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Mentee</TableHead>
          <TableHead>Objectifs</TableHead>
          <TableHead>Durée</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Statut</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {requestsList.length === 0 ? (
          <TableRow>
            <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
              Aucune demande trouvée
            </TableCell>
          </TableRow>
        ) : (
          requestsList.map((request) => (
            <TableRow key={request.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <img
                    src={request.mentee.user.profile_picture || '/default-avatar.png'}
                    alt={`${request.mentee.user.first_name} ${request.mentee.user.last_name}`}
                    className="w-8 h-8 rounded-full"
                  />
                  <div>
                    <div className="font-medium">
                      {request.mentee.user.first_name} {request.mentee.user.last_name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      @{request.mentee.user.username}
                    </div>
                  </div>
                </div>
              </TableCell>
              <TableCell className="max-w-[200px] truncate">
                {request.objectives || 'Non spécifié'}
              </TableCell>
              <TableCell>{request.duration || 'Non spécifié'}</TableCell>
              <TableCell>
                <div className="text-sm">
                  {new Date(request.created_at).toLocaleDateString()}
                </div>
                <div className="text-xs text-muted-foreground">
                  {new Date(request.created_at).toLocaleTimeString()}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className={statusColors[request.status]}>
                  {statusLabels[request.status]}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => openDetailsModal(request)}>
                      <Eye className="mr-2 h-4 w-4" />
                      Voir les détails
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => openMessageModal(request)}>
                      <MessageSquare className="mr-2 h-4 w-4" />
                      Envoyer un message
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    {request.status === 'pending' && (
                      <>
                        <DropdownMenuItem 
                          onClick={() => handleStatusUpdate(request.id, 'accepted')}
                          disabled={isUpdating}
                        >
                          <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                          Accepter
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleStatusUpdate(request.id, 'rejected')}
                          disabled={isUpdating}
                        >
                          <XCircle className="mr-2 h-4 w-4 text-red-500" />
                          Refuser
                        </DropdownMenuItem>
                      </>
                    )}
                    {request.status === 'accepted' && (
                      <DropdownMenuItem 
                        onClick={() => handleStatusUpdate(request.id, 'completed')}
                        disabled={isUpdating}
                      >
                        <CheckCircle className="mr-2 h-4 w-4 text-blue-500" />
                        Marquer comme terminé
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">Demandes de mentorat</h2>
          <p className="text-muted-foreground">
            Gérez les demandes de mentorat que vous avez reçues
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Input
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-[250px]"
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Filtrer par statut</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => setFilterStatus('all')}>
                Tous
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus('pending')}>
                En attente
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus('accepted')}>
                Acceptées
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus('completed')}>
                Terminées
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus('rejected')}>
                Refusées
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus('cancelled')}>
                Annulées
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Tabs defaultValue="pending" className="w-full">
            <TabsList className="w-full grid grid-cols-3">
              <TabsTrigger value="pending" className="flex items-center gap-2">
                <Clock size={16} />
                <span>En attente ({pendingRequests.length})</span>
              </TabsTrigger>
              <TabsTrigger value="active" className="flex items-center gap-2">
                <CheckCircle size={16} />
                <span>En cours ({activeRequests.length})</span>
              </TabsTrigger>
              <TabsTrigger value="past" className="flex items-center gap-2">
                <Calendar size={16} />
                <span>Historique ({pastRequests.length})</span>
              </TabsTrigger>
            </TabsList>
            <TabsContent value="pending" className="p-0">
              {renderRequestsTable(pendingRequests)}
            </TabsContent>
            <TabsContent value="active" className="p-0">
              {renderRequestsTable(activeRequests)}
            </TabsContent>
            <TabsContent value="past" className="p-0">
              {renderRequestsTable(pastRequests)}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Request Details Modal */}
      <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Détails de la demande</DialogTitle>
            <DialogDescription>
              Demande de {selectedRequest?.mentee.user.first_name} {selectedRequest?.mentee.user.last_name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-4 mb-4">
              <img
                src={selectedRequest?.mentee.user.profile_picture || '/default-avatar.png'}
                alt={`${selectedRequest?.mentee.user.first_name} ${selectedRequest?.mentee.user.last_name}`}
                className="w-16 h-16 rounded-full"
              />
              <div>
                <h3 className="font-medium text-lg">
                  {selectedRequest?.mentee.user.first_name} {selectedRequest?.mentee.user.last_name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  @{selectedRequest?.mentee.user.username}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Statut</Label>
                <div className="mt-1">
                  <Badge variant="outline" className={selectedRequest ? statusColors[selectedRequest.status] : ''}>
                    {selectedRequest ? statusLabels[selectedRequest.status] : ''}
                  </Badge>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Date de la demande</Label>
                <p className="text-sm mt-1">
                  {selectedRequest ? new Date(selectedRequest.created_at).toLocaleString() : ''}
                </p>
              </div>

              <div>
                <Label className="text-sm font-medium">Durée souhaitée</Label>
                <p className="text-sm mt-1">
                  {selectedRequest?.duration || 'Non spécifié'}
                </p>
              </div>

              <div>
                <Label className="text-sm font-medium">Objectifs</Label>
                <p className="text-sm mt-1 whitespace-pre-line">
                  {selectedRequest?.objectives || 'Non spécifié'}
                </p>
              </div>

              <div>
                <Label className="text-sm font-medium">Lettre de motivation</Label>
                <p className="text-sm mt-1 whitespace-pre-line">
                  {selectedRequest?.message}
                </p>
              </div>
            </div>
          </div>
          <DialogFooter className="flex justify-between">
            <div className="flex gap-2">
              {selectedRequest?.status === 'pending' && (
                <>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      if (selectedRequest) {
                        handleStatusUpdate(selectedRequest.id, 'rejected');
                        setShowDetailsModal(false);
                      }
                    }}
                    disabled={isUpdating}
                  >
                    <XCircle className="mr-2 h-4 w-4" />
                    Refuser
                  </Button>
                  <Button
                    onClick={() => {
                      if (selectedRequest) {
                        handleStatusUpdate(selectedRequest.id, 'accepted');
                        setShowDetailsModal(false);
                      }
                    }}
                    disabled={isUpdating}
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Accepter
                  </Button>
                </>
              )}
              {selectedRequest?.status === 'accepted' && (
                <Button
                  onClick={() => {
                    if (selectedRequest) {
                      handleStatusUpdate(selectedRequest.id, 'completed');
                      setShowDetailsModal(false);
                    }
                  }}
                  disabled={isUpdating}
                >
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Marquer comme terminé
                </Button>
              )}
            </div>
            <Button variant="outline" onClick={() => setShowDetailsModal(false)}>
              Fermer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Send Message Modal */}
      <Dialog open={showMessageModal} onOpenChange={setShowMessageModal}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Envoyer un message</DialogTitle>
            <DialogDescription>
              Envoyer un message à {selectedRequest?.mentee.user.first_name} {selectedRequest?.mentee.user.last_name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="message">Message</Label>
              <Input
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Écrivez votre message ici..."
                className="h-32"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowMessageModal(false)}>
              Annuler
            </Button>
            <Button onClick={handleSendMessage} disabled={isUpdating || !message.trim()}>
              Envoyer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MentorRequestsPage;