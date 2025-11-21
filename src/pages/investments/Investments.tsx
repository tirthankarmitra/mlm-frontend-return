import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  CircularProgress,
  Alert,
  TextField,
  MenuItem,
  Grid,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Add as AddIcon,
  Visibility as ViewIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
} from '@mui/icons-material';
import { investmentApi } from '@/services/api';
import type { InvestmentResponse, ApprovalStatus } from '@/types';
import { useAppSelector } from '@/store/hooks';
import { toast } from 'react-hot-toast';

export default function Investments() {
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const [loading, setLoading] = useState(true);
  const [investments, setInvestments] = useState<InvestmentResponse[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState<ApprovalStatus | ''>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchInvestments();
  }, [page, rowsPerPage, statusFilter]);

  const fetchInvestments = async () => {
    try {
      setLoading(true);
      const response = await investmentApi.getAllInvestments({
        page,
        size: rowsPerPage,
        status: statusFilter || undefined,
      });
      
      const data = response.data.data;
      if (data) {
        setInvestments(data.items);
        setTotal(data.pagination.total);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load investments');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (investmentId: string) => {
    if (!window.confirm('Are you sure you want to approve this investment?')) {
      return;
    }

    try {
      await investmentApi.approveInvestment(investmentId);
      toast.success('Investment approved successfully');
      fetchInvestments();
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed to approve investment');
    }
  };

  const handleReject = async (investmentId: string) => {
    const reason = window.prompt('Please enter rejection reason:');
    if (!reason) return;

    try {
      await investmentApi.rejectInvestment(investmentId, reason);
      toast.success('Investment rejected');
      fetchInvestments();
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed to reject investment');
    }
  };

  const getStatusColor = (status: ApprovalStatus): 'default' | 'warning' | 'success' | 'error' => {
    switch (status) {
      case 'PENDING':
        return 'warning';
      case 'APPROVED':
        return 'success';
      case 'REJECTED':
        return 'error';
      default:
        return 'default';
    }
  };

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight="bold">
          Investments
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/investments/create')}
        >
          New Investment
        </Button>
      </Box>

      {/* Filters */}
      <Paper elevation={2} sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              select
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ApprovalStatus)}
              size="small"
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="PENDING">Pending</MenuItem>
              <MenuItem value="APPROVED">Approved</MenuItem>
              <MenuItem value="REJECTED">Rejected</MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </Paper>

      {/* Investments Table */}
      <Paper elevation={2}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {user?.role === 'ADMIN' && (
                  <TableCell>Member</TableCell>
                )}
                <TableCell>Amount</TableCell>
                <TableCell>Investment Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Monthly Return</TableCell>
                <TableCell>Total Return</TableCell>
                <TableCell>Payment Method</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={user?.role === 'ADMIN' ? 8 : 7} align="center">
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : investments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={user?.role === 'ADMIN' ? 8 : 7} align="center">
                    <Typography color="text.secondary">No investments found</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                investments.map((investment) => (
                  <TableRow key={investment.id} hover>
                    {user?.role === 'ADMIN' && (
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight="bold">
                            {investment.member?.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {investment.member?.memberCode}
                          </Typography>
                        </Box>
                      </TableCell>
                    )}
                    <TableCell>
                      <Typography fontWeight="bold">
                        ₹{investment.amount.toLocaleString()}
                      </Typography>
                      {investment.isFirstInvestment && (
                        <Chip label="First" size="small" color="primary" sx={{ mt: 0.5 }} />
                      )}
                    </TableCell>
                    <TableCell>
                      {new Date(investment.investmentDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={investment.approvalStatus}
                        color={getStatusColor(investment.approvalStatus)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      ₹{investment.expectedMonthlyReturn.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      ₹{investment.totalExpectedReturn.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption">
                        {investment.paymentMethod}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Box display="flex" gap={1} justifyContent="center">
                        <Tooltip title="View Details">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => navigate(`/investments/${investment.id}`)}
                          >
                            <ViewIcon />
                          </IconButton>
                        </Tooltip>
                        {user?.role === 'ADMIN' && investment.approvalStatus === 'PENDING' && (
                          <>
                            <Tooltip title="Approve">
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() => handleApprove(investment.id)}
                              >
                                <ApproveIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Reject">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleReject(investment.id)}
                              >
                                <RejectIcon />
                              </IconButton>
                            </Tooltip>
                          </>
                        )}
                      </Box>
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

