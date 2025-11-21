import { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  TrendingUp,
  AccountBalance,
  People,
  Payments,
} from '@mui/icons-material';
import { dashboardApi } from '@/services/api';
import type { DashboardSummary } from '@/types';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await dashboardApi.getSummary();
      setData(response.data.data || null);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data');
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

  if (error || !data) {
    return (
      <Alert severity="error">
        {error || 'No data available'}
      </Alert>
    );
  }

  const earningsChartData = [
    {
      name: 'Direct Commissions',
      paid: data.earnings.directCommissions.paid,
      pending: data.earnings.directCommissions.pending,
    },
    {
      name: 'Passive Commissions',
      paid: data.earnings.passiveCommissions.paid,
      pending: data.earnings.passiveCommissions.pending,
    },
    {
      name: 'Investment Returns',
      paid: data.earnings.investmentReturns.paid,
      pending: data.earnings.investmentReturns.pending,
    },
  ];

  const earningsPieData = [
    { name: 'Direct Commissions', value: data.earnings.directCommissions.paid },
    { name: 'Passive Commissions', value: data.earnings.passiveCommissions.paid },
    { name: 'Investment Returns', value: data.earnings.investmentReturns.paid },
  ];

  return (
    <Box>
      {/* Welcome Section */}
      <Box mb={3}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Welcome back, {data.member.name}!
        </Typography>
        <Box display="flex" gap={1} alignItems="center">
          <Chip
            label={`${data.member.memberCode}`}
            color="primary"
            size="small"
          />
          <Chip
            label={`Level ${data.member.level}`}
            color="secondary"
            size="small"
          />
          <Chip
            label={data.member.status}
            color={data.member.status === 'ACTIVE' ? 'success' : 'warning'}
            size="small"
          />
        </Box>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={2}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Total Invested
                  </Typography>
                  <Typography variant="h5" fontWeight="bold">
                    ₹{data.investments.totalInvested.toLocaleString()}
                  </Typography>
                  <Typography variant="caption" color="success.main">
                    {data.investments.activeInvestments} active
                  </Typography>
                </Box>
                <AccountBalance sx={{ fontSize: 40, color: 'primary.main', opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={2}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Total Earnings
                  </Typography>
                  <Typography variant="h5" fontWeight="bold">
                    ₹{data.earnings.totalEarnings.toLocaleString()}
                  </Typography>
                  <Typography variant="caption" color="info.main">
                    ₹{data.earnings.totalPending.toLocaleString()} pending
                  </Typography>
                </Box>
                <TrendingUp sx={{ fontSize: 40, color: 'success.main', opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={2}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Network Size
                  </Typography>
                  <Typography variant="h5" fontWeight="bold">
                    {data.network.totalDownline}
                  </Typography>
                  <Typography variant="caption" color="success.main">
                    {data.network.activeMembers} active
                  </Typography>
                </Box>
                <People sx={{ fontSize: 40, color: 'warning.main', opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={2}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Team Investment
                  </Typography>
                  <Typography variant="h5" fontWeight="bold">
                    ₹{data.network.teamInvestment.toLocaleString()}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {data.network.directReferrals} direct referrals
                  </Typography>
                </Box>
                <Payments sx={{ fontSize: 40, color: 'secondary.main', opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={8}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Earnings Breakdown
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={earningsChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => `₹${value}`} />
                <Legend />
                <Bar dataKey="paid" fill="#4caf50" name="Paid" />
                <Bar dataKey="pending" fill="#ff9800" name="Pending" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Earnings Distribution
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={earningsPieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ₹${entry.value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {earningsPieData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `₹${value}`} />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* Investment Progress */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom fontWeight="bold">
          Investment Returns Progress
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Total Expected Returns
            </Typography>
            <Box display="flex" alignItems="center" gap={2} mb={1}>
              <LinearProgress
                variant="determinate"
                value={(data.investments.totalReturned / (data.investments.totalReturned + data.investments.pendingReturns)) * 100}
                sx={{ flexGrow: 1, height: 10, borderRadius: 5 }}
              />
              <Typography variant="body2" fontWeight="bold">
                {Math.round((data.investments.totalReturned / (data.investments.totalReturned + data.investments.pendingReturns)) * 100)}%
              </Typography>
            </Box>
            <Box display="flex" justifyContent="space-between">
              <Typography variant="caption" color="text.secondary">
                Received: ₹{data.investments.totalReturned.toLocaleString()}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Pending: ₹{data.investments.pendingReturns.toLocaleString()}
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Upcoming Payouts */}
      <Paper elevation={2} sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom fontWeight="bold">
          Upcoming Payouts
        </Typography>
        {data.nextPayouts.length > 0 ? (
          <Grid container spacing={2}>
            {data.nextPayouts.map((payout, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography color="text.secondary" variant="body2">
                      {payout.type}
                    </Typography>
                    <Typography variant="h6" fontWeight="bold" color="primary">
                      ₹{payout.amount.toLocaleString()}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Due: {new Date(payout.date).toLocaleDateString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Typography color="text.secondary">No upcoming payouts</Typography>
        )}
      </Paper>
    </Box>
  );
}

