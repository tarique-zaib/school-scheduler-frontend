import { api } from './axios';

export interface SchoolPeriod {
  id?: number;
  periodNumber: number;
  startTime: string;
  endTime: string;
  isBreak: boolean;
}

export const getSchoolPeriods = async (): Promise<SchoolPeriod[]> => {
  const res = await api.get('/schoolperiods');
  return res.data;
};

export const addSchoolPeriod = async (period: SchoolPeriod) => {
  const res = await api.post('/schoolperiods', period);
  return res.data;
};

export const updateSchoolPeriod = async (
  id: number,
  period: SchoolPeriod
) => {
  const res = await api.put(`/schoolperiods/${id}`, period);
  return res.data;
};

export const deleteSchoolPeriod = async (id: number) => {
  const res = await api.delete(`/schoolperiods/${id}`);
  return res.data;
};