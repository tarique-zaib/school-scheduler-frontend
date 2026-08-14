import { api } from './axios';

export type Subject = {
  id?: number;
  name: string;
};

export const getSubjects = async (): Promise<Subject[]> => {
  const response = await api.get('/Subjects');
  return response.data;
};

export const addSubject = async (subject: Subject): Promise<Subject> => {
  const response = await api.post('/Subjects', subject);
  return response.data;
};