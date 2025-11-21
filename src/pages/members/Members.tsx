import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  CircularProgress,
  TextField,
  Grid,
  MenuItem,
  Button,
} from '@mui/material';
import { PersonAdd } from '@mui/icons-material';
import { memberApi } from '@/services/api';
import { useAppSelector } from '@/store/hooks';
import type { Member, MemberType, UserStatus } from '@/types';

export default function Members() {
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const isAdmin = user?.role === 'ADMIN';
  const [loading, setLoading] = useState(true);
  const [members, setMembers] = useState<Member[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<MemberType | ''>('');
  const [statusFilter, setStatusFilter] = useState<UserStatus | ''>('');

  useEffect(() => {
    fetchMembers();
  }, [page, rowsPerPage, typeFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (page === 0) {
        fetchMembers();
      } else {
        setPage(0);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const response = await memberApi.getAllMembers({
        page,
        pageSize: rowsPerPage,
        search: search || undefined,
        memberType: typeFilter || undefined,
        status: statusFilter || undefined,
      });

      const data = response.data.data;
      if (data) {
        setMembers(data.items);
        setTotal(data.pagination.total);
      }
    } catch (error) {
      console.error('Failed to fetch members', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight="bold">
          {isAdmin ? 'Member Management' : 'My Network'}
        </Typography>
        {isAdmin && (
          <Button
            variant="contained"
            startIcon={<PersonAdd />}
            onClick={() => navigate('/members/create')}
          >
            New Member
          </Button>
        )}
      </Box>

      {/* Filters */}
      <Paper elevation={2} sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              label="Search"
              placeholder="Name, email, or member code"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="small"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              select
              label="Member Type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as MemberType)}
              size="small"
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="ADMIN">Admin</MenuItem>
              <MenuItem value="BDU">BDU</MenuItem>
              <MenuItem value="IBU">IBU</MenuItem>
              <MenuItem value="SUBSCRIBER">Subscriber</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              select
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as UserStatus)}
              size="small"
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="ACTIVE">Active</MenuItem>
              <MenuItem value="INACTIVE">Inactive</MenuItem>
              <MenuItem value="SUSPENDED">Suspended</MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </Paper>

      {/* Members Table */}
      <Paper elevation={2}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Member Code</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Level</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>KYC</TableCell>
                <TableCell>Activation Date</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : members.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    <Typography color="text.secondary">No members found</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                members.map((member) => (
                  <TableRow key={member.id} hover>
                    <TableCell>
                      <Typography fontWeight="bold">
                        {member.memberCode}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {member.firstName} {member.lastName}
                    </TableCell>
                    <TableCell>{member.email}</TableCell>
                    <TableCell>
                      <Chip
                        label={member.memberType}
                        size="small"
                        color={member.memberType === 'BDU' ? 'primary' : 'default'}
                      />
                    </TableCell>
                    <TableCell>Level {member.level}</TableCell>
                    <TableCell>
                      <Chip
                        label={member.status}
                        size="small"
                        color={member.status === 'ACTIVE' ? 'success' : 'warning'}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={member.kycVerified ? 'Verified' : 'Pending'}
                        size="small"
                        color={member.kycVerified ? 'success' : 'default'}
                      />
                    </TableCell>
                    <TableCell>
                      {member.activationDate
                        ? new Date(member.activationDate).toLocaleDateString()
                        : '-'}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </Paper>
    </Box>
  );
}

