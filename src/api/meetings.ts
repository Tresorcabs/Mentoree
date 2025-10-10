import axios from '@/lib/axios';

export interface Meeting {
  id: number;
  mentor: number;
  mentee: number;
  mentor_name: string;
  mentee_name: string;
  scheduled_at: string;
  room_url: string | null;
  recording_url: string | null;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  status_display: string;
  started_at: string | null;
  ended_at: string | null;
  created_at: string;
}

export interface Recording {
  id: string;
  room_name: string;
  status: string;
  duration: number;
  download_url: string;
  created_at: string;
}

export const createMeeting = async (mentorId: number, menteeId: number, scheduledAt: string): Promise<Meeting> => {
  const response = await axios.post('/meetings/', {
    mentor_id: mentorId,
    mentee_id: menteeId,
    scheduled_at: scheduledAt,
  });
  return response.data;
};

export const getMeeting = async (meetingId: number): Promise<Meeting> => {
  const response = await axios.get(`/meetings/${meetingId}/`);
  return response.data;
};

export const getUserMeetings = async (): Promise<Meeting[]> => {
  const response = await axios.get('/meetings/user/');
  return response.data;
};

export const startMeeting = async (meetingId: number): Promise<Meeting> => {
  const response = await axios.post(`/meetings/${meetingId}/start/`);
  return response.data;
};

export const endMeeting = async (meetingId: number): Promise<Meeting> => {
  const response = await axios.post(`/meetings/${meetingId}/end/`);
  return response.data;
};

export const getMeetingRecordings = async (meetingId: number): Promise<Recording[]> => {
  const response = await axios.get(`/meetings/${meetingId}/recordings/`);
  return response.data.recordings || [];
};