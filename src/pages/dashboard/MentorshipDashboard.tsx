import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, CheckCircle, XCircle, History } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import axios from '@/lib/axios';
import type { Mentor } from '@/components/mentors/MentorCard';

interface MentorshipRequest {
  id: number;
  mentor: Mentor;
  message: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
  created_at: string;
  updated_at: string;
}

const statusColors = {
  pending: 'text-yellow-500 bg-yellow-500/10',
  accepted: 'text-green-500 bg-green-500/10',
  rejected: 'text-red-500 bg-red-500/10',
  completed: 'text-blue-500 bg-blue-500/10',
  cancelled: 'text-gray-500 bg-gray-500/10',
};

const statusLabels = {
  pending: 'En attente',
  accepted: 'Acceptée',
  rejected: 'Refusée',
  completed: 'Terminée',
  cancelled: 'Annulée',
};

const RequestCard = ({ request }: { request: MentorshipRequest }) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusUpdate = async (newStatus: MentorshipRequest['status']) => {
    try {
      setIsUpdating(true);
      await axios.post(`/profiles/mentorship-requests/${request.id}/update_status/`, {
        status: newStatus,
      });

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

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <img
              src={request.mentor.user.profile_picture || '/default-avatar.png'}
              alt={`${request.mentor.user.first_name} ${request.mentor.user.last_name}`}
              className="w-12 h-12 rounded-full"
            />
            <div>
              <h3 className="font-medium">
                {request.mentor.user.first_name} {request.mentor.user.last_name}
              </h3>
              <p className="text-sm text-muted-foreground">{request.mentor?.expertise?.slice(0, 2).join(', ')[0]}</p>
            </div>
          </div>
          <span className={`px-2 py-1 rounded-full text-xs ${statusColors[request.status]}`}>
            {statusLabels[request.status]}
          </span>
        </div>

        <p className="text-sm text-muted-foreground mb-4">{request.message}</p>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Envoyée le {new Date(request.created_at).toLocaleDateString()}</span>
          {request.status === 'pending' && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleStatusUpdate('cancelled')}
                disabled={isUpdating}
              >
                Annuler
              </Button>
            </div>
          )}
          {request.status === 'accepted' && (
            <Button
              size="sm"
              onClick={() => handleStatusUpdate('completed')}
              disabled={isUpdating}
            >
              Marquer comme terminé
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

const MentorshipDashboard = () => {
  const [requests, setRequests] = useState<MentorshipRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/profiles/mentorship-requests/');
        setRequests(response.data);
      } catch (error) {
        console.error('Error fetching requests:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  const pendingRequests = requests.filter((r) => r.status === 'pending');
  const activeRequests = requests.filter((r) => r.status === 'accepted');
  const pastRequests = requests.filter(
    (r) => ['completed', 'rejected', 'cancelled'].includes(r.status)
  );

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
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
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold">Mes demandes de mentorat</h2>
      </div>

      <Tabs defaultValue="active" className="space-y-4">
        <TabsList>
          <TabsTrigger value="active" className="flex items-center gap-2">
            <CheckCircle size={16} />
            <span>En cours ({activeRequests.length})</span>
          </TabsTrigger>
          <TabsTrigger value="pending" className="flex items-center gap-2">
            <Clock size={16} />
            <span>En attente ({pendingRequests.length})</span>
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2">
            <History size={16} />
            <span>Historique ({pastRequests.length})</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {activeRequests.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center text-muted-foreground">
                Aucune demande en cours
              </CardContent>
            </Card>
          ) : (
            activeRequests.map((request) => (
              <RequestCard key={request.id} request={request} />
            ))
          )}
        </TabsContent>

        <TabsContent value="pending" className="space-y-4">
          {pendingRequests.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center text-muted-foreground">
                Aucune demande en attente
              </CardContent>
            </Card>
          ) : (
            pendingRequests.map((request) => (
              <RequestCard key={request.id} request={request} />
            ))
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          {pastRequests.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center text-muted-foreground">
                Aucun historique de demande
              </CardContent>
            </Card>
          ) : (
            pastRequests.map((request) => (
              <RequestCard key={request.id} request={request} />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MentorshipDashboard;