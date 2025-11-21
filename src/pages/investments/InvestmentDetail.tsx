import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Chip,
  Divider,
  CircularProgress,
  Alert,
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { investmentApi } from '@/services/api';
import type { InvestmentResponse } from '@/types';

export default function InvestmentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [investment, setInvestment] = useState<InvestmentResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchInvestment();
    }
  }, [id]);

  const fetchInvestment = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const response = await investmentApi.getInvestment(id);
      setInvestment(response.data.data || null);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to load investment');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error || !investment) {
    return <Alert severity="error">{error || 'Investment not found'}</Alert>;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'warning';
      case 'APPROVED': return 'success';
      case 'REJECTED': return 'error';
      default: return 'default';
    }
  };

  return (
    <Box>
      <Box display="flex" alignItems="center" mb={3}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/investments')}
          sx={{ mr: 2 }}
        >
          Back
        </Button>
        <Typography variant="h5" fontWeight="bold">
          Investment Details
        </Typography>
      </Box>

      <Paper elevation={2} sx={{ p: 4 }}>
        {/* Status */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h6">
            Investment ID: {investment.id.slice(0, 8)}...
          </Typography>
          <Chip
            label={investment.approvalStatus}
            color={getStatusColor(investment.approvalStatus) as any}
            size="medium"
          />
        </Box>

        <Divider sx={{ mb: 3 }} />

        {/* Investment Information */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Investment Amount
            </Typography>
            <Typography variant="h5" fontWeight="bold" color="primary" gutterBottom>
              ₹{investment.amount.toLocaleString()}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Investment Date
            </Typography>
            <Typography variant="h6">
              {new Date(investment.investmentDate).toLocaleDateString()}
            </Typography>
          </Grid>

          {investment.member && (
            <>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Member Name
                </Typography>
                <Typography variant="body1">
                  {investment.member.name}
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Member Code
                </Typography>
                <Typography variant="body1">
                  {investment.member.memberCode}
                </Typography>
              </Grid>
            </>
          )}

          <Grid item xs={12}>
            <Divider />
          </Grid>

          {/* Payment Information */}
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              Payment Information
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Payment Method
            </Typography>
            <Typography variant="body1">
              {investment.paymentMethod}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Payment Reference
            </Typography>
            <Typography variant="body1">
              {investment.paymentReference}
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <Divider />
          </Grid>

          {/* Returns Information */}
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              Returns Information
            </Typography>
          </Grid>

          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Monthly Return (14%)
            </Typography>
            <Typography variant="h6" color="success.main">
              ₹{investment.expectedMonthlyReturn.toLocaleString()}
            </Typography>
          </Grid>

          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Total Return (140%)
            </Typography>
            <Typography variant="h6" color="success.main">
              ₹{investment.totalExpectedReturn.toLocaleString()}
            </Typography>
          </Grid>

          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Duration
            </Typography>
            <Typography variant="h6">
              10 Months
            </Typography>
          </Grid>

          {investment.isFirstInvestment && (
            <Grid item xs={12}>
              <Alert severity="info">
                This is the first investment for this member (activation investment)
              </Alert>
            </Grid>
          )}

          {investment.approvalStatus === 'APPROVED' && investment.approvedAt && (
            <>
              <Grid item xs={12}>
                <Divider />
              </Grid>

              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Approval Information
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Approved At
                </Typography>
                <Typography variant="body1">
                  {new Date(investment.approvedAt).toLocaleString()}
                </Typography>
              </Grid>

              {investment.approvedBy && (
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Approved By
                  </Typography>
                  <Typography variant="body1">
                    {investment.approvedBy.name || investment.approvedBy.email || 'Admin'}
                  </Typography>
                </Grid>
              )}
            </>
          )}

          {investment.approvalStatus === 'REJECTED' && investment.rejectionReason && (
            <>
              <Grid item xs={12}>
                <Divider />
              </Grid>

              <Grid item xs={12}>
                <Alert severity="error">
                  <Typography variant="subtitle2" gutterBottom>
                    Rejection Reason
                  </Typography>
                  <Typography variant="body2">
                    {investment.rejectionReason}
                  </Typography>
                </Alert>
              </Grid>
            </>
          )}

          {investment.notes && (
            <>
              <Grid item xs={12}>
                <Divider />
              </Grid>

              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Notes
                </Typography>
                <Typography variant="body1">
                  {investment.notes}
                </Typography>
              </Grid>
            </>
          )}
        </Grid>
      </Paper>
    </Box>
  );
}

