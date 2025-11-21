import { useEffect, useState } from 'react';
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
  Alert,
  Button,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Grid,
} from '@mui/material';
import { PlayArrow, Visibility, CheckCircle } from '@mui/icons-material';
import { payoutApi } from '@/services/api';
import type { PayoutBatch, PayoutBatchDetail } from '@/types';
import { toast } from 'react-hot-toast';

export default function PayoutBatches() {
  const [loading, setLoading] = useState(true);
  const [batches, setBatches] = useState<PayoutBatch[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [processing, setProcessing] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [selectedBatch, setSelectedBatch] = useState<PayoutBatchDetail | null>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    fetchBatches();
  }, [page, rowsPerPage]);

  const fetchBatches = async () => {
    try {
      setLoading(true);
      const response = await payoutApi.getPayoutBatches({
        page,
        size: rowsPerPage,
      });

      const data = response.data.data;
      if (data) {
        setBatches(data.items);
        setTotal(data.pagination.total);
      }
    } catch (error) {
      console.error('Failed to fetch payout batches', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProcessBatch = async (batchId: string) => {
    if (!window.confirm('Are you sure you want to process this payout batch?')) {
      return;
    }

    try {
      setProcessing(batchId);
      await payoutApi.processBatch(batchId);
      toast.success('Payout batch processed successfully');
      fetchBatches();
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to process batch');
    } finally {
      setProcessing(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'warning';
      case 'PROCESSING': return 'info';
      case 'COMPLETED': return 'success';
      case 'CONFIRMED': return 'success';
      case 'FAILED': return 'error';
      default: return 'default';
    }
  };

  const getBatchTypeLabel = (batchType: string) => {
    switch (batchType) {
      case 'WEEKLY_DIRECT': return 'Weekly Direct Commissions';
      case 'MONTHLY_RETURNS_PASSIVE': return 'Monthly Returns & Passive';
      case 'DAILY_INVESTMENT_RETURNS': return 'Daily Investment Returns';
      default: return batchType;
    }
  };

  const getBatchTypeColor = (batchType: string): 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'default' => {
    switch (batchType) {
      case 'WEEKLY_DIRECT': return 'primary';
      case 'MONTHLY_RETURNS_PASSIVE': return 'secondary';
      case 'DAILY_INVESTMENT_RETURNS': return 'info';
      default: return 'default';
    }
  };

  const handleViewDetails = async (batchId: string) => {
    try {
      setLoadingDetails(true);
      const response = await payoutApi.getBatchDetails(batchId);
      const data = response.data.data;
      if (data) {
        setSelectedBatch(data);
        setDetailsDialogOpen(true);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to fetch batch details');
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleConfirmBatch = async (batchId: string) => {
    if (!window.confirm('Are you sure you want to confirm this payout batch completion? This action cannot be undone.')) {
      return;
    }

    try {
      setConfirming(batchId);
      await payoutApi.confirmBatch(batchId);
      toast.success('Payout batch confirmed successfully');
      fetchBatches();
      if (selectedBatch?.id === batchId) {
        setDetailsDialogOpen(false);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to confirm batch');
    } finally {
      setConfirming(null);
    }
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight="bold">
          Payout Batches
        </Typography>
      </Box>

      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="body2" component="div">
          <strong>Scheduled Jobs:</strong>
          <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
            <li><strong>Weekly Direct Commissions:</strong> Every Monday at 00:00</li>
            <li><strong>Monthly Passive Commissions:</strong> 1st of each month at 00:00</li>
            <li><strong>Daily Investment Returns:</strong> Every day at 00:00 (30 days from approval)</li>
          </ul>
        </Typography>
      </Alert>

      <Paper elevation={2}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Batch Type</TableCell>
                <TableCell>Batch Date</TableCell>
                <TableCell>Period</TableCell>
                <TableCell>Total Amount</TableCell>
                <TableCell>Total Records</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Processed At</TableCell>
                <TableCell>Confirmed At</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} align="center">
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : batches.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center">
                    <Typography color="text.secondary">No payout batches found</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                batches.map((batch) => (
                  <TableRow key={batch.id} hover>
                    <TableCell>
                      <Chip
                        label={getBatchTypeLabel(batch.batchType)}
                        size="small"
                        color={getBatchTypeColor(batch.batchType)}
                      />
                    </TableCell>
                    <TableCell>
                      {new Date(batch.batchDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" display="block">
                        {new Date(batch.periodStart).toLocaleDateString()}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        to {new Date(batch.periodEnd).toLocaleDateString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight="bold">
                        ₹{batch.totalAmount.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell>{batch.totalRecords}</TableCell>
                    <TableCell>
                      <Chip
                        label={batch.status}
                        size="small"
                        color={getStatusColor(batch.status) as any}
                      />
                    </TableCell>
                    <TableCell>
                      {batch.processedAt
                        ? new Date(batch.processedAt).toLocaleString()
                        : '-'}
                    </TableCell>
                    <TableCell>
                      {batch.confirmedAt
                        ? new Date(batch.confirmedAt).toLocaleString()
                        : '-'}
                      {batch.confirmedBy && (
                        <Typography variant="caption" display="block" color="text.secondary">
                          by {batch.confirmedBy.name}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell align="center">
                      <Box display="flex" gap={1} justifyContent="center">
                        <Tooltip title="View Details">
                          <IconButton
                            size="small"
                            color="info"
                            onClick={() => handleViewDetails(batch.id)}
                            disabled={loadingDetails}
                          >
                            <Visibility />
                          </IconButton>
                        </Tooltip>
                        {batch.status === 'PENDING' && (
                          <Tooltip title="Process Batch">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleProcessBatch(batch.id)}
                              disabled={processing === batch.id}
                            >
                              {processing === batch.id ? (
                                <CircularProgress size={20} />
                              ) : (
                                <PlayArrow />
                              )}
                            </IconButton>
                          </Tooltip>
                        )}
                        {batch.status === 'COMPLETED' && !batch.confirmedAt && (
                          <Tooltip title="Confirm Completion">
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() => handleConfirmBatch(batch.id)}
                              disabled={confirming === batch.id}
                            >
                              {confirming === batch.id ? (
                                <CircularProgress size={20} />
                              ) : (
                                <CheckCircle />
                              )}
                            </IconButton>
                          </Tooltip>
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

      {/* Batch Details Dialog */}
      <Dialog
        open={detailsDialogOpen}
        onClose={() => setDetailsDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">Batch Details</Typography>
            {selectedBatch && (
              <Chip
                label={getBatchTypeLabel(selectedBatch.batchType)}
                size="small"
                color={getBatchTypeColor(selectedBatch.batchType)}
              />
            )}
          </Box>
        </DialogTitle>
        <DialogContent>
          {loadingDetails ? (
            <Box display="flex" justifyContent="center" p={3}>
              <CircularProgress />
            </Box>
          ) : selectedBatch ? (
            <Box>
              <Grid container spacing={2} mb={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">Batch ID</Typography>
                  <Typography variant="body2">{selectedBatch.id}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">Batch Date</Typography>
                  <Typography variant="body2">
                    {new Date(selectedBatch.batchDate).toLocaleString()}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">Period</Typography>
                  <Typography variant="body2">
                    {new Date(selectedBatch.periodStart).toLocaleDateString()} to{' '}
                    {new Date(selectedBatch.periodEnd).toLocaleDateString()}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">Status</Typography>
                  <Box>
                    <Chip
                      label={selectedBatch.status}
                      size="small"
                      color={getStatusColor(selectedBatch.status) as any}
                    />
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">Total Amount</Typography>
                  <Typography variant="h6" color="primary">
                    ₹{selectedBatch.totalAmount.toLocaleString()}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">Total Records</Typography>
                  <Typography variant="body2">{selectedBatch.totalRecords}</Typography>
                </Grid>
                {selectedBatch.successfulPayments !== undefined && (
                  <Grid item xs={12} sm={6}>
                    <Typography variant="caption" color="text.secondary">Successful Payments</Typography>
                    <Typography variant="body2" color="success.main">
                      {selectedBatch.successfulPayments}
                    </Typography>
                  </Grid>
                )}
                {selectedBatch.failedPayments !== undefined && (
                  <Grid item xs={12} sm={6}>
                    <Typography variant="caption" color="text.secondary">Failed Payments</Typography>
                    <Typography variant="body2" color="error.main">
                      {selectedBatch.failedPayments}
                    </Typography>
                  </Grid>
                )}
                {selectedBatch.processedAt && (
                  <Grid item xs={12} sm={6}>
                    <Typography variant="caption" color="text.secondary">Processed At</Typography>
                    <Typography variant="body2">
                      {new Date(selectedBatch.processedAt).toLocaleString()}
                    </Typography>
                  </Grid>
                )}
                {selectedBatch.confirmedAt && (
                  <Grid item xs={12} sm={6}>
                    <Typography variant="caption" color="text.secondary">Confirmed At</Typography>
                    <Typography variant="body2">
                      {new Date(selectedBatch.confirmedAt).toLocaleString()}
                    </Typography>
                    {selectedBatch.confirmedBy && (
                      <Typography variant="caption" color="text.secondary">
                        by {selectedBatch.confirmedBy.name}
                      </Typography>
                    )}
                  </Grid>
                )}
              </Grid>

              {selectedBatch.payments && selectedBatch.payments.length > 0 && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle2" gutterBottom>
                    Payment Details
                  </Typography>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Member Code</TableCell>
                          <TableCell>Member Name</TableCell>
                          <TableCell>Amount</TableCell>
                          <TableCell>Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {selectedBatch.payments.map((payment) => (
                          <TableRow key={payment.id}>
                            <TableCell>{payment.memberCode}</TableCell>
                            <TableCell>{payment.memberName}</TableCell>
                            <TableCell>₹{payment.amount.toLocaleString()}</TableCell>
                            <TableCell>
                              <Chip
                                label={payment.status}
                                size="small"
                                color={
                                  payment.status === 'SUCCESS'
                                    ? 'success'
                                    : payment.status === 'FAILED'
                                    ? 'error'
                                    : 'warning'
                                }
                              />
                              {payment.errorMessage && (
                                <Typography variant="caption" display="block" color="error">
                                  {payment.errorMessage}
                                </Typography>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </>
              )}
            </Box>
          ) : null}
        </DialogContent>
        <DialogActions>
          {selectedBatch && selectedBatch.status === 'COMPLETED' && !selectedBatch.confirmedAt && (
            <Button
              onClick={() => handleConfirmBatch(selectedBatch.id)}
              color="success"
              variant="contained"
              disabled={confirming === selectedBatch.id}
              startIcon={confirming === selectedBatch.id ? <CircularProgress size={16} /> : <CheckCircle />}
            >
              {confirming === selectedBatch.id ? 'Confirming...' : 'Confirm Completion'}
            </Button>
          )}
          <Button onClick={() => setDetailsDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

