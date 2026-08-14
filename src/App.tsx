import { useEffect, useState } from 'react';
import TeacherUtilizationDashboard from './components/TeacherUtilizationDashboard';
import ClassSubjectManagement from './components/ClassSubjectManagement';
import {
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Button,
  TextField,
  Stack,
  Box,
  AppBar,
  Toolbar,
  Avatar,
  Grid,
  Card,
  CardContent,
  Tabs,
  Tab,
} from '@mui/material';

import SchoolIcon from '@mui/icons-material/School';
import DashboardIcon from '@mui/icons-material/Dashboard';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import GroupsIcon from '@mui/icons-material/Groups';
import ClassIcon from '@mui/icons-material/Class';
import EventNoteIcon from '@mui/icons-material/EventNote';

import { api } from './api/axios';
import { addClassRoom, getClassRooms } from './api/classRoomsApi';
import type { ClassRoom } from './api/classRoomsApi';
import { generateTimetable, getTimetable } from './api/timetableApi';
import {
  getSchoolPeriods,
  addSchoolPeriod,
  updateSchoolPeriod,
  deleteSchoolPeriod,
} from './api/schoolPeriodsApi';

import type { SchoolPeriod } from './api/schoolPeriodsApi';
interface Teacher {
  id?: number;
  name: string;
  maxPeriodsPerDay: number;
  maxPeriodsPerWeek: number;
}

export default function App() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const [periods, setPeriods] = useState<SchoolPeriod[]>([]);

  const [newPeriod, setNewPeriod] = useState<SchoolPeriod>({
    periodNumber: 1,
    startTime: '08:00',
    endTime: '08:45',
    isBreak: false,
  });

  interface TimetableCell {
    subject: string;
    teacher: string;
  }

  const [timetable, setTimetable] = useState<Record<string, TimetableCell>>({});
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [classes, setClasses] = useState<ClassRoom[]>([]);

  const [teacher, setTeacher] = useState<Teacher>({
    name: '',
    maxPeriodsPerDay: 6,
    maxPeriodsPerWeek: 30,
  });

  const [className, setClassName] = useState('');
  const [subjectName, setSubjectName] = useState('');
  const [selectedClass, setSelectedClass] = useState('VN');

  const getSubjectColor = (subject: string) => {
    if (subject.includes('Mathematics')) return '#2563eb';
    if (subject.includes('English')) return '#16a34a';
    if (subject.includes('Science')) return '#ea580c';
    if (subject.includes('Hindi')) return '#db2777';
    if (subject.includes('Computer')) return '#7c3aed';
    if (subject.includes('Social Studies')) return '#9333ea';

    return '#475569';
  };

  const loadTeachers = async () => {
    const res = await api.get('/teachers');
    setTeachers(res.data);
  };

  const loadClasses = async () => {
    const data = await getClassRooms();
    setClasses(data);
  };

  const loadTimetable = async () => {
    const data = await getTimetable();

    const map: Record<string, TimetableCell> = {};

    data.forEach((entry: any) => {
      const className = entry.classRoom?.name?.trim();
      const day = entry.dayOfWeek?.trim();
      const period = entry.periodNumber;

      if (!className || !day || !period) {
        return;
      }

      const key = `${className}-${day}-${period}`;

      map[key] = {
        subject: entry.subject?.name || 'FREE',
        teacher: entry.teacher?.name || '',
      };
    });

    console.log('TIMETABLE FROM API:', data);
    console.log('TIMETABLE MAP:', map);

    setTimetable(map);
  };

  const getTimetableCell = (
    className: string,
    day: string,
    periodNumber: number
  ): TimetableCell => {
    const key = `${className.trim()}-${day.trim()}-${periodNumber}`;

    return (
      timetable[key] || {
        subject: 'FREE',
        teacher: '',
      }
    );
  };

  const loadPeriods = async () => {
    const data = await getSchoolPeriods();
    setPeriods(data);
  };

  useEffect(() => {
    const init = async () => {
      await loadTeachers();
      await loadClasses();
      await loadPeriods();
      await loadTimetable();
    };

    init();
  }, []);

  const addTeacher = async () => {
    await api.post('/teachers', teacher);

    setTeacher({
      name: '',
      maxPeriodsPerDay: 6,
      maxPeriodsPerWeek: 30,
    });

    loadTeachers();
  };

  const createClass = async () => {
    if (!className.trim()) return;

    await addClassRoom({ name: className });

    setClassName('');
    loadClasses();
  };

  const createSubject = async () => {
    if (!subjectName.trim()) return;

    await api.post('/subjects', {
      name: subjectName.trim(),
    });

    setSubjectName('');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background:
          'linear-gradient(135deg, #0f172a 0%, #111827 45%, #1e293b 100%)',
        color: '#fff',
        pb: 6,
      }}
    >
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          background: 'rgba(15,23,42,0.75)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar sx={{ bgcolor: '#2563eb' }}>
              <SchoolIcon />
            </Avatar>

            <Box>
              <Typography variant="h6" fontWeight={700}>
                School Scheduler Pro
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                Intelligent timetable management
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={2}>
            <Button
              color="inherit"
              startIcon={<DashboardIcon />}
              onClick={() =>
                document
                  .getElementById('dashboard-section')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              Dashboard
            </Button>

            <Button
              color="inherit"
              startIcon={<CalendarMonthIcon />}
              onClick={() =>
                document
                  .getElementById('timetable-section')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              Timetable
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 4 }}>
        <Box id="dashboard-section" sx={{ mb: 4 }}>
          <TeacherUtilizationDashboard />
        </Box>

        <Box sx={{ mb: 4 }}>
          <ClassSubjectManagement />
        </Box>

        <Grid
          container
          spacing={3}
          sx={{
            mb: 4,
            '& .MuiGrid-item': {
              display: 'flex',
            },
            '& .MuiPaper-root': {
              width: '100%',
              height: '100%',
            },
          }}
        >
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper sx={{ p: 4, borderRadius: 5 }}>
              <Typography variant="h4" fontWeight={700} gutterBottom>
                Add Teacher
              </Typography>

              <Stack spacing={2}>
                <TextField
                  label="Teacher Name"
                  value={teacher.name}
                  onChange={(e) =>
                    setTeacher({ ...teacher, name: e.target.value })
                  }
                  fullWidth
                />

                <TextField
                  label="Max / Day"
                  type="number"
                  value={teacher.maxPeriodsPerDay}
                  onChange={(e) =>
                    setTeacher({
                      ...teacher,
                      maxPeriodsPerDay: Number(e.target.value),
                    })
                  }
                  fullWidth
                />

                <TextField
                  label="Max / Week"
                  type="number"
                  value={teacher.maxPeriodsPerWeek}
                  onChange={(e) =>
                    setTeacher({
                      ...teacher,
                      maxPeriodsPerWeek: Number(e.target.value),
                    })
                  }
                  fullWidth
                />

                <Button
                  variant="contained"
                  size="large"
                  onClick={addTeacher}
                  fullWidth
                  sx={{
                    borderRadius: 3,
                    py: 1.5,
                    background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
                  }}
                >
                  ADD
                </Button>
              </Stack>
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <Paper sx={{ p: 4, borderRadius: 5 }}>
              <Typography variant="h4" fontWeight={700} gutterBottom>
                Add Class
              </Typography>

              <Stack direction="row" spacing={2}>
                <TextField
                  label="Class Name"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  fullWidth
                />

                <Button
                  variant="contained"
                  color="success"
                  size="large"
                  onClick={createClass}
                  sx={{ borderRadius: 3, px: 3 }}
                >
                  ADD
                </Button>
              </Stack>
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <Paper sx={{ p: 4, borderRadius: 5 }}>
              <Typography variant="h4" fontWeight={700} gutterBottom>
                Add Subject
              </Typography>

              <Stack direction="row" spacing={2}>
                <TextField
                  label="Subject Name"
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  fullWidth
                />

                <Button
                  variant="contained"
                  color="secondary"
                  size="large"
                  onClick={createSubject}
                  sx={{ borderRadius: 3, px: 3 }}
                >
                  ADD
                </Button>
              </Stack>
            </Paper>
          </Grid>
        </Grid>

        <Paper sx={{ p: 3, mt: 4, mb: 4 }}>
          <Typography variant="h5" gutterBottom>
            School Period Settings
          </Typography>

          <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
            <TextField
              label="Period No"
              type="number"
              value={newPeriod.periodNumber}
              onChange={(e) =>
                setNewPeriod({
                  ...newPeriod,
                  periodNumber: Number(e.target.value),
                })
              }
            />

            <TextField
              label="Start Time"
              type="time"
              value={newPeriod.startTime}
              onChange={(e) =>
                setNewPeriod({
                  ...newPeriod,
                  startTime: e.target.value,
                })
              }
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              label="End Time"
              type="time"
              value={newPeriod.endTime}
              onChange={(e) =>
                setNewPeriod({
                  ...newPeriod,
                  endTime: e.target.value,
                })
              }
              InputLabelProps={{ shrink: true }}
            />

            <Button
              variant="contained"
              onClick={async () => {
                await addSchoolPeriod(newPeriod);
                await loadPeriods();
              }}
            >
              Add Period
            </Button>
          </Stack>

          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Period</TableCell>
                <TableCell>Start</TableCell>
                <TableCell>End</TableCell>
                <TableCell>Break</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {periods.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>P{p.periodNumber}</TableCell>
                  <TableCell>{p.startTime}</TableCell>
                  <TableCell>{p.endTime}</TableCell>
                  <TableCell>{p.isBreak ? 'YES' : 'NO'}</TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      color="error"
                      onClick={async () => {
                        await deleteSchoolPeriod(p.id!);
                        await loadPeriods();
                      }}
                    >
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>

        <Paper
          sx={{
            p: 2,
            mb: 4,
            borderRadius: 4,
            background: 'rgba(255,255,255,0.08)',
            backdropFilter: 'blur(10px)',
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems="center"
            spacing={2}
          >
            <Tabs
              value={selectedClass}
              onChange={(_, value) => setSelectedClass(value)}
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                '& .MuiTab-root': {
                  color: 'rgba(255,255,255,0.7)',
                  fontWeight: 700,
                  textTransform: 'none',
                  fontSize: '1rem',
                  minHeight: 56,
                  borderRadius: 2,
                  mx: 0.5,
                },
                '& .Mui-selected': {
                  color: '#fff !important',
                  background: 'linear-gradient(135deg,#2563eb,#7c3aed)',
                },
                '& .MuiTabs-indicator': {
                  display: 'none',
                },
              }}
            >
              {classes.map((c) => (
                <Tab key={c.id} value={c.name} label={c.name} />
              ))}
            </Tabs>

            <Button
              variant="contained"
              size="large"
              color="success"
              onClick={async () => {
                await generateTimetable();
                await loadPeriods();
                await loadTimetable();
                alert('Timetable generated successfully');
              }}
              sx={{
                px: 5,
                py: 1.5,
                borderRadius: 3,
                fontWeight: 700,
                boxShadow: '0 10px 30px rgba(34,197,94,0.35)',
              }}
            >
              GENERATE TIMETABLE
            </Button>
          </Stack>
        </Paper>

        <Paper
          id="timetable-section"
          sx={{
            p: { xs: 2, md: 4 },
            borderRadius: 5,
            overflowX: 'auto',
            '&::-webkit-scrollbar': {
              height: 8,
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: '#64748b',
              borderRadius: 4,
            },
          }}
        >
          <Typography
            variant="h3"
            fontWeight={800}
            textAlign="center"
            gutterBottom
          >
            Weekly Timetable - {selectedClass}
          </Typography>

          <Table
            sx={{
              minWidth: { xs: 760, md: 1100 },
            }}
          >
            <TableHead
              sx={{
                position: 'sticky',
                top: 64,
                zIndex: 2,
                backgroundColor: '#ffffff',
              }}
            >
              <TableRow>
                <TableCell>
                  <b>Period</b>
                </TableCell>
                {days.map((day) => (
                  <TableCell key={day} align="center">
                    <b>{day}</b>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {periods.map((period) => (
                <TableRow key={String(period.periodNumber)}>
                  <TableCell sx={{ fontWeight: 700, minWidth: 140 }}>
                    <Typography fontWeight={800}>
                      {period.isBreak ? 'BREAK' : `P${period.periodNumber}`}
                    </Typography>

                    {!period.isBreak && (
                      <Typography variant="caption" color="text.secondary">
                        {period.startTime} - {period.endTime}
                      </Typography>
                    )}
                  </TableCell>

                  {days.map((day) => {
                    const cell = getTimetableCell(
                      selectedClass,
                      day,
                      period.periodNumber
                    );

                    return (
                      <TableCell
                        key={`${selectedClass}-${day}-${period.periodNumber}`}
                        align="center"
                      >
                        {period.isBreak ? (
                          <Box
                            sx={{
                              py: 2,
                              borderRadius: 3,
                              background:
                                'linear-gradient(135deg, #ef4444, #f97316)',
                              color: '#fff',
                              fontWeight: 800,
                              letterSpacing: 1,
                            }}
                          >
                            BREAK
                          </Box>
                        ) : (
                          <Box
                            sx={{
                              p: { xs: 1.25, md: 2 },
                              minHeight: { xs: 84, md: 100 },
                              minWidth: { xs: 120, md: 170 },
                              borderRadius: { xs: 3, md: 4 },
                              background: getSubjectColor(cell.subject),
                              color: '#fff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              textAlign: 'center',
                              fontWeight: 700,
                              boxShadow: '0 8px 20px rgba(0,0,0,0.15)',
                              transition: 'all 0.25s ease',
                              cursor: 'pointer',
                              '&:hover': {
                                transform: 'translateY(-4px) scale(1.02)',
                                boxShadow: '0 16px 30px rgba(0,0,0,0.25)',
                              },
                            }}
                          >
                            <Typography
                              sx={{
                                whiteSpace: 'pre-line',
                                fontWeight: 700,
                                lineHeight: 1.5,
                              }}
                            >
                              {cell.subject}
                              {'\n'}
                              {cell.teacher}
                            </Typography>
                          </Box>
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      </Container>
    </Box>
  );
}
