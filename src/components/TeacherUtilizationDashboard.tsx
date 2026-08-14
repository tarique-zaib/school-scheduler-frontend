import { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  LinearProgress,
  Avatar,
  Chip,
  Stack,
  Divider,
} from '@mui/material';

import GroupsIcon from '@mui/icons-material/Groups';
import ClassIcon from '@mui/icons-material/Class';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import EventNoteIcon from '@mui/icons-material/EventNote';

import {
  getDashboardSummary,
  getTeacherUtilization,
  type DashboardSummary,
  type TeacherUtilization,
} from '../api/dashboardApi';

export default function TeacherUtilizationDashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [teachers, setTeachers] = useState<TeacherUtilization[]>([]);

  useEffect(() => {
    const load = async () => {
      const [summaryData, teacherData] = await Promise.all([
        getDashboardSummary(),
        getTeacherUtilization(),
      ]);

      setSummary(summaryData);
      setTeachers(teacherData);
    };

    load();
  }, []);

  const getColor = (value: number) => {
    if (value >= 90) return 'error';
    if (value >= 70) return 'warning';
    return 'success';
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        📊 Teacher Utilization Dashboard
      </Typography>

      {summary && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 4 }}>
              <CardContent>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar sx={{ bgcolor: '#2563eb' }}>
                    <GroupsIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h5" fontWeight="bold">
                      {summary.totalTeachers}
                    </Typography>
                    <Typography color="text.secondary">Teachers</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 4 }}>
              <CardContent>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar sx={{ bgcolor: '#16a34a' }}>
                    <ClassIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h5" fontWeight="bold">
                      {summary.totalClasses}
                    </Typography>
                    <Typography color="text.secondary">Classes</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 4 }}>
              <CardContent>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar sx={{ bgcolor: '#ea580c' }}>
                    <CalendarMonthIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h5" fontWeight="bold">
                      {summary.activeLeaves}
                    </Typography>
                    <Typography color="text.secondary">
                      Active Leaves
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 4 }}>
              <CardContent>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar sx={{ bgcolor: '#7c3aed' }}>
                    <EventNoteIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h5" fontWeight="bold">
                      {summary.activeSubstitutions}
                    </Typography>
                    <Typography color="text.secondary">
                      Substitutions
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      <Grid container spacing={3}>
        {teachers.map((teacher) => (
          <Grid item xs={12} md={6} lg={4} key={teacher.teacherId}>
            <Card
              sx={{
                borderRadius: 4,
                height: '100%',
                background: '#ffffff',
                border: '1px solid rgba(15,23,42,0.08)',
                boxShadow: '0 10px 25px rgba(15,23,42,0.08)',
                transition: 'all 0.25s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 20px 40px rgba(15,23,42,0.15)',
                },
              }}
            >
              <CardContent>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ mb: 2 }}
                >
                  <Box>
                    <Typography variant="h6" fontWeight="bold">
                      {teacher.teacherName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Max: {teacher.maxPeriodsPerWeek} periods/week
                    </Typography>
                  </Box>

                  <Chip
                    label={
                      teacher.weeklyUtilizationPercent >= 90
                        ? 'Overloaded'
                        : teacher.weeklyUtilizationPercent >= 70
                          ? 'High Load'
                          : 'Healthy'
                    }
                    color={getColor(teacher.weeklyUtilizationPercent)}
                  />
                </Stack>

                <Divider sx={{ mb: 2 }} />

                <Typography variant="body2" sx={{ mb: 1 }}>
                  Today: {teacher.allocatedToday} /{teacher.maxPeriodsPerDay}{' '}
                  periods
                </Typography>

                <LinearProgress
                  variant="determinate"
                  value={teacher.dailyUtilizationPercent}
                  color={getColor(teacher.dailyUtilizationPercent)}
                  sx={{ height: 8, borderRadius: 4, mb: 2 }}
                />

                <Typography variant="body2" sx={{ mb: 1 }}>
                  Week: {teacher.allocatedThisWeek} /{teacher.maxPeriodsPerWeek}{' '}
                  periods
                </Typography>

                <LinearProgress
                  variant="determinate"
                  value={teacher.weeklyUtilizationPercent}
                  color={getColor(teacher.weeklyUtilizationPercent)}
                  sx={{ height: 10, borderRadius: 4, mb: 2 }}
                />

                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  spacing={2}
                  sx={{ mt: 2 }}
                >
                  <Box sx={{ textAlign: 'center', flex: 1 }}>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      display="block"
                    >
                      Free Today
                    </Typography>

                    <Typography variant="h6" fontWeight="bold">
                      {teacher.freeToday}
                    </Typography>
                  </Box>

                  <Divider orientation="vertical" flexItem />

                  <Box sx={{ textAlign: 'center', flex: 1 }}>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      display="block"
                    >
                      Free Week
                    </Typography>

                    <Typography variant="h6" fontWeight="bold">
                      {teacher.freeThisWeek}
                    </Typography>
                  </Box>

                  <Divider orientation="vertical" flexItem />

                  <Box sx={{ textAlign: 'center', flex: 1 }}>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      display="block"
                    >
                      Utilization
                    </Typography>

                    <Typography variant="h6" fontWeight="bold">
                      {teacher.weeklyUtilizationPercent}%
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
