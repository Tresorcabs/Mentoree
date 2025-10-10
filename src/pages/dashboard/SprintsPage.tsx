import React, { useState } from 'react';
import { SprintPlanner, TaskBoard, SprintDetails } from '@/components/sprints';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/context/AuthContext';

const SprintsPage: React.FC = () => {
  const { user } = useAuth();
  const [selectedSprintId, setSelectedSprintId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState(user?.role === 'mentor' ? 'planner' : 'board');

  const isMentor = user?.role === 'mentor';
  const tabs = isMentor
    ? [
        { value: 'planner', label: 'Sprint Planner' },
        { value: 'board', label: 'Task Board' },
        { value: 'details', label: 'Sprint Details' }
      ]
    : [
        { value: 'board', label: 'Task Board' },
        { value: 'details', label: 'Sprint Details' }
      ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Sprints & Planning</h1>
        <p className="text-muted-foreground">
          {isMentor
            ? 'Create and manage sprints for your mentees'
            : 'Track your progress through assigned sprints and tasks'
          }
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className={`grid w-full ${tabs.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
          {tabs.map(tab => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {isMentor && (
          <TabsContent value="planner" className="space-y-6">
            <SprintPlanner />
          </TabsContent>
        )}

        <TabsContent value="board" className="space-y-6">
          <div className="mb-4">
            <label className="text-sm font-medium">Sprint ID:</label>
            <input
              type="number"
              value={selectedSprintId || ''}
              onChange={(e) => setSelectedSprintId(e.target.value ? parseInt(e.target.value) : null)}
              className="ml-2 px-2 py-1 border rounded"
              placeholder="Enter sprint ID"
            />
          </div>
          {selectedSprintId ? (
            <TaskBoard sprintId={selectedSprintId} />
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Enter a sprint ID to view the task board</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="details" className="space-y-6">
          <div className="mb-4">
            <label className="text-sm font-medium">Sprint ID:</label>
            <input
              type="number"
              value={selectedSprintId || ''}
              onChange={(e) => setSelectedSprintId(e.target.value ? parseInt(e.target.value) : null)}
              className="ml-2 px-2 py-1 border rounded"
              placeholder="Enter sprint ID"
            />
          </div>
          {selectedSprintId ? (
            <SprintDetails sprintId={selectedSprintId} />
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Enter a sprint ID to view sprint details</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SprintsPage;