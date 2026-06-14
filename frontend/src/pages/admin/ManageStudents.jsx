import { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Chip, Skeleton, TextField, InputAdornment
} from '@mui/material';
import { People, Search } from '@mui/icons-material';

export default function ManageStudents() {
  const [loading] = useState(false);
  const [search, setSearch] = useState('');
  // In a real app this would come from an API
  const students = [];

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
        <People sx={{ fontSize: 32, color: 'primary.main' }} />
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Students</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>Manage registered students</Typography>
        </Box>
      </Box>

      <TextField fullWidth placeholder="Search students..." value={search}
        onChange={(e) => setSearch(e.target.value)} sx={{ mb: 3 }}
        InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }} />

      <Card>
        <CardContent sx={{ p: 0 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Name</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Email</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Exams Taken</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Avg Score</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell colSpan={5} sx={{ textAlign: 'center', py: 6 }}>
                    <People sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                    <Typography sx={{ color: 'text.secondary' }}>No students registered yet</Typography>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
}
