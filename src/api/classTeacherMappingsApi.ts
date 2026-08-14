import { api } from './axios';

export interface ClassTeacherMapping {
  id?: number;
  classRoomId: number;
  subjectId: number;
  teacherId: number;
  className?: string;
  subjectName?: string;
  teacherName?: string;
}

export const getClassTeacherMappings = async () => {
  const res = await api.get<ClassTeacherMapping[]>('/ClassTeacherMappings');
  return res.data;
};

export const addClassTeacherMapping = async (data: ClassTeacherMapping) => {
  const res = await api.post('/ClassTeacherMappings', data);
  return res.data;
};

export const deleteClassTeacherMapping = async (id: number) => {
  await api.delete(`/ClassTeacherMappings/${id}`);
};