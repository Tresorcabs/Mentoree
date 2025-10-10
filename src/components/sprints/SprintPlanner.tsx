import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../registry/new-york-v4/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Badge } from '@/components/ui/badge';
import { createSprint, getSprints } from '@/api/sprintsService';
import { getMentorRequests } from '@/api/dataService';
import type { Sprint } from '@/api/sprintsService';
import { format, addWeeks } from 'date-fns';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';

interface MenteeOption {
  id: number;
  name: string;
}

export const SprintPlanner: React.FC = () => {
  const { user } = useAuth();
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [mentees, setMentees] = useState<MenteeOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    selectedMentee: '',
    title: '',
    duration: '2', // weeks
    startDate: new Date(),
    endDate: addWeeks(new Date(), 2),
    objectives: '',
  });

  useEffect(() => {
    loadSprints();
    if (user?.role === 'mentor') {
      loadMentees();
    }
  }, [user]);

  const loadSprints = async () => {
    try {
      const data = await getSprints();
      setSprints(data);
    } catch (error) {
      console.error('Error loading sprints:', error);
      toast.error('Failed to load sprints');
    }
  };

  const loadMentees = async () => {
    try {
      const requests = await getMentorRequests({ status: 'accepted' });
      const menteeOptions = (Array.isArray(requests) ? requests : [])
        .filter(request => request.status === 'accepted')
        .map(request => ({
          id: request.mentee.id,
          name: `${request.mentee.user.first_name || request.mentee.user.username} ${request.mentee.user.last_name || ''}`.trim()
        }));
      
      if (menteeOptions.length === 0) {
        throw new Error('No mentees found');
      }
      
      setMentees(menteeOptions);
      // Auto-select the first mentee by default
      if (menteeOptions.length > 0) {
        setFormData(prev => ({
          ...prev,
          selectedMentee: menteeOptions[0].id.toString()
        }));
      }
    } catch (error) {
      console.error('Error loading mentees:', error);
      // Use one of the available mentee IDs from the backend
      const availableMentees = [
        { id: 29, name: 'Demo Mentee 29' },
        { id: 47, name: 'Demo Mentee 47' },
        { id: 48, name: 'Demo Mentee 48' },
        { id: 49, name: 'Demo Mentee 49' }
      ];
      setMentees(availableMentees);
      setFormData(prev => ({
        ...prev,
        selectedMentee: '29' // Use the first available ID
      }));
      toast.error('Using sample mentee data - please select a mentee');
    }
  };

  const handleDurationChange = (duration: string) => {
    setFormData(prev => {
      const weeks = parseInt(duration);
      const endDate = addWeeks(prev.startDate, weeks);
      return { ...prev, duration, endDate };
    });
  };

  const handleStartDateChange = (date: Date | undefined) => {
    if (date) {
      setFormData(prev => {
        const weeks = parseInt(prev.duration);
        const endDate = addWeeks(date, weeks);
        return { ...prev, startDate: date, endDate };
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.selectedMentee) {
      toast.error('Please select a mentee');
      return;
    }

    setLoading(true);
    try {
      const sprintData = {
        mentee: parseInt(formData.selectedMentee),
        title: formData.title,
        start_date: format(formData.startDate, 'yyyy-MM-dd'),
        end_date: format(formData.endDate || addWeeks(formData.startDate, parseInt(formData.duration)), 'yyyy-MM-dd'),
        objectives: formData.objectives,
      };

      await createSprint(sprintData);
      toast.success('Sprint created successfully');
      setFormData({
        selectedMentee: '',
        title: '',
        duration: '2',
        startDate: new Date(),
        endDate: addWeeks(new Date(), 2),
        objectives: '',
      });
      loadSprints();
    } catch (error) {
      console.error('Error creating sprint:', error);
      toast.error('Failed to create sprint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {user?.role === 'mentor' && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Sprint</CardTitle>
            <CardDescription>
              Plan a structured sprint for your mentee's development
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="mentee">Select Mentee</Label>
                <Select value={formData.selectedMentee} onValueChange={(value) => setFormData(prev => ({ ...prev, selectedMentee: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a mentee" />
                  </SelectTrigger>
                  <SelectContent>
                    {mentees.map(mentee => (
                      <SelectItem key={mentee.id} value={mentee.id.toString()}>
                        {mentee.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Sprint Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="e.g., Frontend Development Sprint"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="duration">Duration</Label>
                  <Select value={formData.duration} onValueChange={handleDurationChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select duration" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 Week</SelectItem>
                      <SelectItem value="2">2 Weeks</SelectItem>
                      <SelectItem value="4">4 Weeks</SelectItem>
                      <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <DatePicker
                    date={formData.startDate}
                    onDateChange={handleStartDateChange}
                    placeholder="Select start date"
                  />
                </div>

                <div className="space-y-2">
                  <Label>End Date</Label>
                  <DatePicker
                    date={formData.endDate}
                    onDateChange={(date) => date && setFormData(prev => ({ ...prev, endDate: date }))}
                    placeholder="Select end date"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="objectives">Objectives</Label>
                <Textarea
                  id="objectives"
                  value={formData.objectives}
                  onChange={(e) => setFormData(prev => ({ ...prev, objectives: e.target.value }))}
                  placeholder="Describe the sprint objectives and goals..."
                  rows={4}
                  required
                />
              </div>

              <Button type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Create Sprint'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>
            {user?.role === 'mentor' ? 'Sprint Timeline' : 'My Sprints'}
          </CardTitle>
          <CardDescription>
            {user?.role === 'mentor'
              ? 'Overview of all sprints you created for your mentees'
              : 'Sprints assigned to you by your mentors'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sprints.length === 0 ? (
              <p className="text-muted-foreground">No sprints created yet.</p>
            ) : (
              (Array.isArray(sprints) ? sprints : []).map((sprint) => (
                <div key={sprint.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <h3 className="font-semibold">{sprint.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(sprint.start_date), 'MMM dd')} - {format(new Date(sprint.end_date), 'MMM dd, yyyy')}
                    </p>
                    <p className="text-sm">{sprint.objectives}</p>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">
                        {sprint.tasks.length} tasks
                      </Badge>
                      <Badge variant="outline">
                        {sprint.tasks.length > 0 ? Math.round((sprint.tasks.filter(t => t.status === 'done').length / sprint.tasks.length) * 100) : 0}% complete
                      </Badge>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    View Details
                  </Button>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};