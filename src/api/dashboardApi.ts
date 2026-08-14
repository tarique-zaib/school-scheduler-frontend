import { api } from './axios';

export interface DashboardSummary {
  totalTeachers: number;
  totalClasses: number;
  totalEntries: number;
  activeLeaves: number;
  activeSubstitutions: number;
}

export interface TeacherUtilization {
  teacherId: number;
  teacherName: string;
  maxPeriodsPerDay: number;
  maxPeriodsPerWeek: number;
  allocatedToday: number;
  allocatedThisWeek: number;
  freeToday: number;
  freeThisWeek: number;
  dailyUtilizationPercent: number;
  weeklyUtilizationPercent: number;
  isOverloaded: boolean;
  hasFreeCapacity: boolean;
}

export const getDashboardSummary = async (): Promise<DashboardSummary> => {
  const res = await api.get('/dashboard/summary');
  return res.data;
};

export const getTeacherUtilization = async (): Promise<
  TeacherUtilization[]
> => {
  const res = await api.get('/dashboard/teacher-utilization');
  return res.data;
};