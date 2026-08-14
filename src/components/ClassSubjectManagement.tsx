import { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Select,
  MenuItem,
  Button,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  IconButton,
  TextField,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { getClassRooms } from '../api/classRoomsApi';
import { api } from '../api/axios';
import {
  getClassSubjectRequirements,
  addClassSubjectRequirement,
  updateClassSubjectRequirement,
  deleteClassSubjectRequirement,
  type ClassSubjectRequirement,
} from '../api/classSubjectRequirementsApi';

interface Subject {
  id: number;
  name: string;
}

export default function ClassSubjectManagement() {
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedClass, setSelectedClass] = useState<number>(1);
  const [requirements, setRequirements] = useState<ClassSubjectRequirement[]>(
    []
  );

  const [subjectId, setSubjectId] = useState(0);
  const [periods, setPeriods] = useState(5);
  const totalPeriods = requirements.reduce(
    (sum, r) => sum + r.requiredPeriodsPerWeek,
    0
  );

  useEffect(() => {
    loadInitial();
  }, []);

  useEffect(() => {
    if (selectedClass) loadRequirements(selectedClass);
  }, [selectedClass]);

  const loadInitial = async () => {
    const cls = await getClassRooms();
    setClasses(cls);

    const subRes = await api.get<Subject[]>('/subjects');
    setSubjects(subRes.data);
  };

  const loadRequirements = async (classId: number) => {
    const data = await getClassSubjectRequirements(classId);
    setRequirements(data);
  };

  const addSubject = async () => {
    if (!subjectId) return;

    await addClassSubjectRequirement({
      classRoomId: selectedClass,
      subjectId,
      requiredPeriodsPerWeek: periods,
    });

    setSubjectId(0);
    setPeriods(5);
    loadRequirements(selectedClass);
  };

  const updatePeriods = async (
    item: ClassSubjectRequirement,
    value: number
  ) => {
    await updateClassSubjectRequirement(item.id!, {
      ...item,
      requiredPeriodsPerWeek: value,
    });

    loadRequirements(selectedClass);
  };

  const removeSubject = async (id: number) => {
    await deleteClassSubjectRequirement(id);
    loadRequirements(selectedClass);
  };

  return (
    <Paper sx={{ p: 3, mt: 3, borderRadius: 3 }}>
      <Typography variant="h5" fontWeight={700} mb={3}>
        Class Subject Management
      </Typography>
      <Typography variant="subtitle1" sx={{ mb: 1 }}>
        Managing subjects for:
        <b> {classes.find((c) => c.id === selectedClass)?.name}</b>
      </Typography>

      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 3 }}>
        Total Configured Periods: {totalPeriods} / 30
      </Typography>

      <Stack direction="row" spacing={2} mb={3}>
        <Select
          value={selectedClass}
          onChange={(e) => setSelectedClass(Number(e.target.value))}
          sx={{ minWidth: 180 }}
        >
          {classes.map((c) => (
            <MenuItem key={c.id} value={c.id}>
              {c.name}
            </MenuItem>
          ))}
        </Select>

        <Select
          value={subjectId}
          onChange={(e) => setSubjectId(Number(e.target.value))}
          displayEmpty
          sx={{ minWidth: 220 }}
        >
          <MenuItem value={0}>Select Subject</MenuItem>
          {subjects.map((s) => (
            <MenuItem key={s.id} value={s.id}>
              {s.name}
            </MenuItem>
          ))}
        </Select>

        <TextField
          type="number"
          label="Periods/Week"
          value={periods}
          onChange={(e) => setPeriods(Number(e.target.value))}
          sx={{ width: 140 }}
        />

        <Button variant="contained" onClick={addSubject}>
          Add Subject
        </Button>
      </Stack>

      <Table>
        <TableHead>
          <TableRow>
            <TableCell>
              <b>Subject</b>
            </TableCell>
            <TableCell width={220}>
              <b>Periods / Week</b>
            </TableCell>
            <TableCell width={100}>
              <b>Action</b>
            </TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {requirements.map((r) => (
            <TableRow key={r.id}>
              <TableCell>{r.subjectName}</TableCell>

              <TableCell>
                <TextField
                  type="number"
                  size="small"
                  value={r.requiredPeriodsPerWeek}
                  onChange={(e) => updatePeriods(r, Number(e.target.value))}
                  sx={{ width: 100 }}
                />
              </TableCell>

              <TableCell>
                <IconButton color="error" onClick={() => removeSubject(r.id!)}>
                  <DeleteIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Box
        mt={3}
        sx={{
          bgcolor: '#f5f7fb',
          border: '1px solid #e0e7ff',
          borderRadius: 2,
          p: 2,
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          💡 After updating subjects or periods, click
          <b> Generate Timetable</b> to apply the new configuration.
        </Typography>
      </Box>
    </Paper>
  );
}
