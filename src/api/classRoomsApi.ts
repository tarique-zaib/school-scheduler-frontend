import { api } from './axios';

// Type only
export type ClassRoom = {
  id?: number;
  name: string;
};

export const getClassRooms = async (): Promise<ClassRoom[]> => {
  const response = await api.get('/ClassRooms');
  return response.data;
};

export const addClassRoom = async (
  classRoom: ClassRoom
): Promise<ClassRoom> => {
  const response = await api.post('/ClassRooms', classRoom);
  return response.data;
};