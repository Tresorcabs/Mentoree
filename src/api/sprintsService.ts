import api from "@/lib/axios";

// Types
export interface Sprint {
  id: number;
  mentor: number;
  mentee: number;
  title: string;
  start_date: string;
  end_date: string;
  objectives: string;
  created_at: string;
  tasks: Task[];
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  due_date?: string;
  status: 'todo' | 'in_progress' | 'done';
  created_at: string;
  updated_at: string;
}

// Create a new sprint
export const createSprint = async (sprintData: {
  mentee: number;
  title: string;
  start_date: string;
  end_date: string;
  objectives: string;
}): Promise<Sprint> => {
  console.log("Creating sprint with data:", sprintData);
  try {
    const response = await api.post("sprints/", sprintData);
    if (response.status === 201) {
      return response.data;
    }
    throw new Error("Failed to create sprint");
  } catch (error) {
    console.error("Error creating sprint:", error);
    throw error;
  }
};

// Get a specific sprint with tasks
export const getSprint = async (id: number): Promise<Sprint> => {
  try {
    const response = await api.get(`sprints/${id}/`);
    if (response.status === 200) {
      return response.data;
    }
    throw new Error("Failed to fetch sprint");
  } catch (error) {
    console.error("Error fetching sprint:", error);
    throw error;
  }
};

// Get all sprints for the current user
export const getSprints = async (): Promise<Sprint[]> => {
  try {
    const response = await api.get("sprints/");
    if (response.status === 200) {
      // Handle paginated response
      if (response.data.results) {
        return response.data.results;
      }
      // Handle non-paginated response
      return Array.isArray(response.data) ? response.data : [];
    }
    throw new Error("Failed to fetch sprints");
  } catch (error) {
    console.error("Error fetching sprints:", error);
    throw error;
  }
};

// Create a new task
export const addTask = async (taskData: {
  sprint: number;
  title: string;
  description?: string;
  due_date?: string;
}): Promise<Task> => {
  try {
    const response = await api.post("tasks/", taskData);
    if (response.status === 201) {
      return response.data;
    }
    throw new Error("Failed to create task");
  } catch (error) {
    console.error("Error creating task:", error);
    throw error;
  }
};

// Update a task
export const updateTask = async (id: number, updateData: {
  status?: 'todo' | 'in_progress' | 'done';
  description?: string;
}): Promise<Task> => {
  try {
    const response = await api.patch(`tasks/${id}/`, updateData);
    if (response.status === 200) {
      return response.data;
    }
    throw new Error("Failed to update task");
  } catch (error) {
    console.error("Error updating task:", error);
    throw error;
  }
};

// Get tasks for a specific sprint
export const getSprintTasks = async (sprintId: number): Promise<Task[]> => {
  try {
    const response = await api.get(`sprints/${sprintId}/sprint_tasks/`);
    if (response.status === 200) {
      // Handle paginated response
      if (response.data.results) {
        return response.data.results;
      }
      // Handle non-paginated response
      return Array.isArray(response.data) ? response.data : [];
    }
    throw new Error("Failed to fetch tasks");
  } catch (error) {
    console.error("Error fetching tasks:", error);
    throw error;
  }
};