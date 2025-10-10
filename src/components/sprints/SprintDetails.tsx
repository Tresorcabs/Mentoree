import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DatePicker } from '@/components/ui/date-picker';
import { Plus, CheckCircle, Circle } from 'lucide-react';
import { getSprint, addTask, updateTask } from '@/api/sprintsService';
import type { Sprint, Task } from '@/api/sprintsService';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface SprintDetailsProps {
  sprintId: number;
}

export const SprintDetails: React.FC<SprintDetailsProps> = ({ sprintId }) => {
  const [sprint, setSprint] = useState<Sprint | null>(null);
  const [loading, setLoading] = useState(false);
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    due_date: undefined as Date | undefined,
  });

  useEffect(() => {
    loadSprint();
  }, [sprintId]);

  const loadSprint = async () => {
    try {
      const data = await getSprint(sprintId);
      setSprint(data);
    } catch (error) {
      console.error('Error loading sprint:', error);
      toast.error('Failed to load sprint');
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sprint) return;

    setLoading(true);
    try {
      const taskData = {
        sprint: sprint.id,
        title: newTask.title,
        description: newTask.description || undefined,
        due_date: newTask.due_date ? format(newTask.due_date, 'yyyy-MM-dd') : undefined,
      };

      await addTask(taskData);
      toast.success('Task added successfully');
      setNewTask({ title: '', description: '', due_date: undefined });
      setShowAddTask(false);
      loadSprint();
    } catch (error) {
      console.error('Error adding task:', error);
      toast.error('Failed to add task');
    } finally {
      setLoading(false);
    }
  };

  const handleTaskStatusChange = async (taskId: number, currentStatus: string) => {
    const newStatus = currentStatus === 'done' ? 'todo' : 'done';
    try {
      await updateTask(taskId, { status: newStatus });
      if (sprint) {
        setSprint({
          ...sprint,
          tasks: (Array.isArray(sprint.tasks) ? sprint.tasks : []).map(task =>
            task.id === taskId ? { ...task, status: newStatus } : task
          )
        });
      }
      toast.success('Task updated successfully');
    } catch (error) {
      console.error('Error updating task:', error);
      toast.error('Failed to update task');
    }
  };

  if (!sprint) {
    return <div>Loading...</div>;
  }

  const completedTasks = (Array.isArray(sprint.tasks) ? sprint.tasks : []).filter(task => task.status === 'done').length;
  const totalTasks = (Array.isArray(sprint.tasks) ? sprint.tasks : []).length;
  const progressPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            {sprint.title}
            <Badge variant="outline">
              {format(new Date(sprint.start_date), 'MMM dd')} - {format(new Date(sprint.end_date), 'MMM dd, yyyy')}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Objectives</h3>
              <p className="text-muted-foreground">{sprint.objectives}</p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold">Progress</h3>
                <span className="text-sm text-muted-foreground">
                  {completedTasks}/{totalTasks} tasks completed
                </span>
              </div>
              <Progress value={progressPercentage} className="w-full" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Tasks
            <Dialog open={showAddTask} onOpenChange={setShowAddTask}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Task
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Task</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddTask} className="space-y-4">
                  <div>
                    <Label htmlFor="task-title">Title</Label>
                    <Input
                      id="task-title"
                      value={newTask.title}
                      onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="task-description">Description (optional)</Label>
                    <Textarea
                      id="task-description"
                      value={newTask.description}
                      onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label>Due Date (optional)</Label>
                    <DatePicker
                      date={newTask.due_date}
                      onDateChange={(date) => setNewTask(prev => ({ ...prev, due_date: date }))}
                      placeholder="Select due date"
                    />
                  </div>
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Adding...' : 'Add Task'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {sprint.tasks.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No tasks yet. Add your first task!</p>
            ) : (
              (Array.isArray(sprint.tasks) ? sprint.tasks : []).map((task) => (
                <div key={task.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium">{task.title}</h4>
                      <Badge variant={task.status === 'done' ? 'default' : 'secondary'} className="text-xs">
                        {task.status === 'done' ? 'Done' : task.status === 'in_progress' ? 'In Progress' : 'To Do'}
                      </Badge>
                    </div>
                    {task.description && (
                      <p className="text-sm text-muted-foreground mb-1">{task.description}</p>
                    )}
                    {task.due_date && (
                      <p className="text-xs text-muted-foreground">
                        Due: {format(new Date(task.due_date), 'MMM dd, yyyy')}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleTaskStatusChange(task.id, task.status)}
                    className="ml-2"
                  >
                    {task.status === 'done' ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <Circle className="h-4 w-4" />
                    )}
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