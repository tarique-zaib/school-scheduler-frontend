import { api } from './axios';

export interface TimetableEntry {
  id?: number;

  classRoomId: number;
  teacherId: number;
  subjectId: number;

  dayOfWeek: string;
  periodNumber: number;

  classRoom?: {
    id: number;
    name: string;
  };

  teacher?: {
    id: number;
    name: string;
    maxPeriodsPerDay: number;
    maxPeriodsPerWeek: number;
  };

  subject?: {
    id: number;
    name: string;
  };
}

export const getTimetable = async () => {
  const response = await api.get<TimetableEntry[]>('/Timetable');
  return response.data;
};

export const generateTimetable = async () => {
  const response = await api.post('/Timetable/generate');
  return response.data;
};

export const clearTimetable = async () => {
  const response = await api.delete('/Timetable/clear');
  return response.data;
};