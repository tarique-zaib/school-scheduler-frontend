import { api } from './axios';

export interface TeacherSubjectMapping {
  id: number;
  teacherId: number;
  subjectId: number;
  teacher?: {
    id: number;
    name: string;
  };
  subject?: {
    id: number;
    name: string;
  };
}

export const getTeacherSubjects = async () => {
  const res = await api.get<TeacherSubjectMapping[]>('/teachersubjects');
  return res.data;
};

export const addTeacherSubject = async (teacherId: number, subjectId: number) => {
  const res = await api.post('/teachersubjects', {
    teacherId,
    subjectId,
  });
  return res.data;
};

export const deleteTeacherSubject = async (id: number) => {
  await api.delete(`/teachersubjects/${id}`);
};