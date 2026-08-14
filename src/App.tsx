import { schoolThemes } from './themes/schoolThemes';
import { useEffect, useState } from 'react';
import TeacherUtilizationDashboard from './components/TeacherUtilizationDashboard';
import ClassSubjectManagement from './components/ClassSubjectManagement';
import ClassTeacherAssignment from './components/ClassTeacherAssignment';
import DeleteIcon from '@mui/icons-material/Delete';
import {
  getTeacherSubjects,
  addTeacherSubject,
  deleteTeacherSubject,
} from './api/teacherSubjectsApi';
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
  Divider,
  MenuItem,
  IconButton,
  Select,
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
import type { TeacherSubjectMapping } from './api/teacherSubjectsApi';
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

interface Subject {
  id: number;
  name: string;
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

  const [currentThemeKey, setCurrentThemeKey] = useState('aster');
  const theme = schoolThemes[currentThemeKey];

  const [teacherSubjectMappings, setTeacherSubjectMappings] = useState<
    TeacherSubjectMapping[]
  >([]);

  const [teacherSubjectForm, setTeacherSubjectForm] = useState({
    teacherId: 0,
    subjectId: 0,
  });

  interface TimetableCell {
    subject: string;
    teacher: string;
  }

  const [timetable, setTimetable] = useState<Record<string, TimetableCell>>({});
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [classes, setClasses] = useState<ClassRoom[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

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

  const loadTeacherSubjectMappings = async () => {
    const data = await getTeacherSubjects();
    setTeacherSubjectMappings(data);
  };

  const loadTeachers = async () => {
    const res = await api.get('/teachers');
    setTeachers(res.data);
  };

  const loadClasses = async () => {
    const data = await getClassRooms();
    setClasses(data);
  };

  const loadSubjects = async () => {
    const res = await api.get<Subject[]>('/subjects');
    setSubjects(res.data);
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
      await loadSubjects();
      await loadPeriods();
      await loadTimetable();
      await loadTeacherSubjectMappings();
    };

    init();
  }, []);

  const assignTeacherSubject = async () => {
    if (!teacherSubjectForm.teacherId || !teacherSubjectForm.subjectId) {
      alert('Please select both teacher and subject');
      return;
    }

    try {
      await addTeacherSubject(
        teacherSubjectForm.teacherId,
        teacherSubjectForm.subjectId
      );

      setTeacherSubjectForm({
        teacherId: 0,
        subjectId: 0,
      });

      await loadTeacherSubjectMappings();
    } catch (err: any) {
      alert(err.response?.data || 'Assignment failed');
    }
  };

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
    await loadSubjects();
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: '#eef5fb',
        transition: 'all 0.4s ease',
      }}
    >
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          background: theme.appBarGradient,
          color: '#ffffff',
          boxShadow: '0 8px 24px rgba(11,79,138,0.18)',
          borderBottom: '1px solid rgba(255,255,255,0.12)',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar
              src={theme.logo}
              variant="rounded"
              sx={{
                width: 275,
                height: 115,
                bgcolor: '#ffffff',
                p: 0.5,
                borderRadius: 2,
                boxShadow: '0 6px 18px rgba(0,0,0,0.18)',
              }}
            />
            <Divider
              orientation="vertical"
              flexItem
              sx={{ borderColor: 'rgba(255,255,255,0.18)' }}
            />
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 0.25,
                minWidth: 260,
              }}
            >
              <Typography
                variant="h5"
                fontWeight={800}
                sx={{
                  lineHeight: 1.1,
                  letterSpacing: '-0.02em',
                  whiteSpace: 'nowrap',
                }}
              >
                {theme.schoolName}
              </Typography>

              <Typography
                variant="caption"
                sx={{
                  opacity: 0.9,
                  fontWeight: 500,
                  letterSpacing: '0.02em',
                  display: 'block',
                }}
              >
                Smart Timetable & Teacher Management System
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
            <Select
              size="small"
              value={currentThemeKey}
              onChange={(e) => setCurrentThemeKey(e.target.value)}
              sx={{
                bgcolor: 'rgba(255,255,255,0.12)',
                color: 'white',
                minWidth: 160,
                '& .MuiSvgIcon-root': { color: 'white' },
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'rgba(255,255,255,0.3)',
                },
              }}
            >
              <MenuItem value="aster">Aster Public School</MenuItem>
              <MenuItem value="dps">Delhi Public School</MenuItem>
              <MenuItem value="dav">DAV Public School</MenuItem>
              <MenuItem value="default">Default Theme</MenuItem>
            </Select>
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
                    background: theme.appBarGradient,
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
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper sx={{ p: 4, borderRadius: 5, height: '100%' }}>
              <Typography variant="h4" fontWeight={700} gutterBottom>
                Teacher–Subject Assignment
              </Typography>

              <Stack spacing={2}>
                <TextField
                  select
                  label="Teacher"
                  value={teacherSubjectForm.teacherId || ''}
                  onChange={(e) =>
                    setTeacherSubjectForm({
                      ...teacherSubjectForm,
                      teacherId: Number(e.target.value),
                    })
                  }
                  fullWidth
                >
                  {teachers.map((t) => (
                    <MenuItem key={t.id} value={t.id}>
                      {t.name}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  label="Subject"
                  value={teacherSubjectForm.subjectId || ''}
                  onChange={(e) =>
                    setTeacherSubjectForm({
                      ...teacherSubjectForm,
                      subjectId: Number(e.target.value),
                    })
                  }
                  fullWidth
                >
                  {subjects.map((s) => (
                    <MenuItem key={s.id} value={s.id}>
                      {s.name}
                    </MenuItem>
                  ))}
                </TextField>

                <Button
                  variant="contained"
                  onClick={assignTeacherSubject}
                  fullWidth
                  sx={{
                    py: 1.5,
                    borderRadius: 3,
                    background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.secondary} 100%)`,
                    boxShadow: `0 10px 24px ${theme.primary}33`,
                    '&:hover': {
                      background: `linear-gradient(135deg, ${theme.secondary} 0%, ${theme.primary} 100%)`,
                      transform: 'translateY(-2px)',
                      boxShadow: `0 14px 30px ${theme.primary}44`,
                    },
                    transition: 'all 0.25s ease',
                  }}
                >
                  ASSIGN SUBJECT
                </Button>

                <Divider sx={{ my: 1 }} />

                <Typography variant="subtitle1" fontWeight={600}>
                  Current Assignments
                </Typography>

                <Stack spacing={1}>
                  {teacherSubjectMappings.map((m) => (
                    <Box
                      key={m.id}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        p: 1.5,
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 2,
                      }}
                    >
                      <Box>
                        <Typography fontWeight={600}>
                          {m.teacher?.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {m.subject?.name}
                        </Typography>
                      </Box>

                      <IconButton
                        color="error"
                        onClick={async () => {
                          await deleteTeacherSubject(m.id);
                          await loadTeacherSubjectMappings();
                        }}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  ))}
                </Stack>
              </Stack>
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, md: 8 }}>
            <ClassTeacherAssignment />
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
                  color: '#334155',
                  fontWeight: 700,
                  textTransform: 'none',
                  minHeight: 52,
                  borderRadius: 2,
                  mx: 0.5,
                },
                '& .Mui-selected': {
                  color: '#ffffff !important',
                  background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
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

                              // Aster-style premium card
                              background: getSubjectColor(cell.subject),
                              backgroundImage:
                                'linear-gradient(180deg, rgba(255,255,255,0.16), rgba(255,255,255,0))',

                              border: '1px solid rgba(255,255,255,0.18)',
                              backdropFilter: 'blur(4px)',

                              color: '#fff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              textAlign: 'center',
                              fontWeight: 700,

                              boxShadow: '0 12px 28px rgba(15,23,42,0.18)',

                              transition: 'all 0.25s ease',
                              cursor: 'pointer',

                              '&:hover': {
                                transform: 'translateY(-4px) scale(1.02)',
                                boxShadow: '0 18px 36px rgba(15,23,42,0.28)',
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
