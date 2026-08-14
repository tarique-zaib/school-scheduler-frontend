import { api } from './axios';

export interface Teacher {
  id: number;
  name: string;
  maxPeriodsPerDay: number;
  maxPeriodsPerWeek: number;
}

export const getTeachers = async () => {
  const res = await api.get<Teacher[]>('/teachers');
  return res.data;
};

export const addTeacher = async (teacher: Omit<Teacher, 'id'>) => {
  const res = await api.post('/teachers', teacher);
  return res.data;
};

export const deleteTeacher = async (id: number) => {
  await api.delete(`/teachers/${id}`);
};