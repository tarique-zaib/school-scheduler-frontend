import { useEffect, useState } from 'react';
import {
  Paper, Typography, Stack, Select, MenuItem, Button,
  Table, TableHead, TableRow, TableCell, TableBody, IconButton
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

import { getClassRooms } from '../api/classRoomsApi';
import { getTeachers } from '../api/teachersApi';
import { api } from '../api/axios';

import {
  getClassTeacherMappings,
  addClassTeacherMapping,
  deleteClassTeacherMapping,
  type ClassTeacherMapping
} from '../api/classTeacherMappingsApi';

interface Subject {
  id: number;
  name: string;
}

export default function ClassTeacherAssignment() {
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [mappings, setMappings] = useState<ClassTeacherMapping[]>([]);

  const [classRoomId, setClassRoomId] = useState(0);
  const [subjectId, setSubjectId] = useState(0);
  const [teacherId, setTeacherId] = useState(0);

  const loadData = async () => {
    setClasses(await getClassRooms());
    setTeachers(await getTeachers());

    const subRes = await api.get<Subject[]>('/subjects');
    setSubjects(subRes.data);

    setMappings(await getClassTeacherMappings());
  };

  useEffect(() => {
    loadData();
  }, []);

  const assign = async () => {
    if (!classRoomId || !subjectId || !teacherId) return;

    await addClassTeacherMapping({
      classRoomId,
      subjectId,
      teacherId,
    });

    setClassRoomId(0);
    setSubjectId(0);
    setTeacherId(0);
    loadData();
  };

  return (
    <Paper sx={{ p: 3, borderRadius: 3 }}>
      <Typography variant="h5" fontWeight={700} mb={3}>
        Class–Teacher Assignment
      </Typography>

      <Stack direction="row" spacing={2} mb={3} flexWrap="wrap">
        <Select value={classRoomId} onChange={(e) => setClassRoomId(Number(e.target.value))} displayEmpty sx={{ minWidth: 180 }}>
          <MenuItem value={0}>Select Class</MenuItem>
          {classes.map(c => (<MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>))}
        </Select>

        <Select value={subjectId} onChange={(e) => setSubjectId(Number(e.target.value))} displayEmpty sx={{ minWidth: 180 }}>
          <MenuItem value={0}>Select Subject</MenuItem>
          {subjects.map(s => (<MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>))}
        </Select>

        <Select value={teacherId} onChange={(e) => setTeacherId(Number(e.target.value))} displayEmpty sx={{ minWidth: 220 }}>
          <MenuItem value={0}>Select Teacher</MenuItem>
          {teachers.map(t => (<MenuItem key={t.id} value={t.id}>{t.name}</MenuItem>))}
        </Select>

        <Button variant="contained" onClick={assign}>
          Assign
        </Button>
      </Stack>

      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell><b>Class</b></TableCell>
            <TableCell><b>Subject</b></TableCell>
            <TableCell><b>Teacher</b></TableCell>
            <TableCell width={80}><b>Action</b></TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {mappings.map(m => (
            <TableRow key={m.id}>
              <TableCell>{m.className}</TableCell>
              <TableCell>{m.subjectName}</TableCell>
              <TableCell>{m.teacherName}</TableCell>
              <TableCell>
                <IconButton color="error" onClick={() => deleteClassTeacherMapping(m.id!)}>
                  <DeleteIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
  );
}