import { api } from './axios';

export interface ClassSubjectRequirement {
  id?: number;
  classRoomId: number;
  subjectId: number;
  subjectName?: string;
  requiredPeriodsPerWeek: number;
}

export const getClassSubjectRequirements = async (classId: number) => {
  const res = await api.get<ClassSubjectRequirement[]>(
    `/ClassSubjectRequirements/${classId}`
  );
  return res.data;
};

export const addClassSubjectRequirement = async (
  data: ClassSubjectRequirement
) => {
  const res = await api.post('/ClassSubjectRequirements', data);
  return res.data;
};

export const updateClassSubjectRequirement = async (
  id: number,
  data: ClassSubjectRequirement
) => {
  const res = await api.put(`/ClassSubjectRequirements/${id}`, data);
  return res.data;
};

export const deleteClassSubjectRequirement = async (id: number) => {
  const res = await api.delete(`/ClassSubjectRequirements/${id}`);
  return res.data;
};

