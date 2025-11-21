import { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  Alert,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
} from '@mui/material';
import {
  People,
  TrendingUp,
  AccountBalance,
} from '@mui/icons-material';
import { memberApi } from '@/services/api';
import { useAppSelector } from '@/store/hooks';
import type { DownlineMember } from '@/types';

export default function Network() {
  const user = useAppSelector((state) => state.auth.user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downline, setDownline] = useState<DownlineMember[]>([]);
  const [summary, setSummary] = useState({
    totalMembers: 0,
    activeMembers: 0,
    totalInvestment: 0,
    levelBreakdown: {} as Record<string, number>,
  });

  useEffect(() => {
    fetchNetworkData();
  }, []);

  const fetchNetworkData = async () => {
    if (!user?.memberId) return;

    try {
      setLoading(true);
      const response = await memberApi.getDownline(user.memberId, 2); // Get 2 levels down
      const data = response.data.data;
      if (data) {
        setDownline(data.downline);
        setSummary(data.summary);
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to load network data');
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

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" mb={3}>
        My Network
      </Typography>

      {/* Summary Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Total Members
                  </Typography>
                  <Typography variant="h4" fontWeight="bold">
                    {summary.totalMembers}
                  </Typography>
                  <Typography variant="caption" color="success.main">
                    {summary.activeMembers} active
                  </Typography>
                </Box>
                <People sx={{ fontSize: 50, color: 'primary.main', opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Team Investment
                  </Typography>
                  <Typography variant="h4" fontWeight="bold">
                    ₹{summary.totalInvestment.toLocaleString()}
                  </Typography>
                </Box>
                <AccountBalance sx={{ fontSize: 50, color: 'success.main', opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Network Growth
                  </Typography>
                  <Typography variant="h4" fontWeight="bold">
                    {Math.round((summary.activeMembers / (summary.totalMembers || 1)) * 100)}%
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Active Rate
                  </Typography>
                </Box>
                <TrendingUp sx={{ fontSize: 50, color: 'warning.main', opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Level Breakdown */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom fontWeight="bold">
          Level Breakdown
        </Typography>
        <Grid container spacing={2}>
          {Object.entries(summary.levelBreakdown).map(([level, count]) => (
            <Grid item xs={6} sm={3} key={level}>
              <Box textAlign="center">
                <Typography variant="h4" color="primary" fontWeight="bold">
                  {count}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Level {level}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Downline Members */}
      <Paper elevation={2}>
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="h6" fontWeight="bold">
            Downline Members
          </Typography>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Member</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Level</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Direct Children</TableCell>
                <TableCell>Total Downline</TableCell>
                <TableCell>Investment</TableCell>
                <TableCell>Activation Date</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {downline.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    <Typography color="text.secondary">
                      No downline members yet
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                downline.map((member) => (
                  <TableRow key={member.id} hover>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">
                          {member.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {member.memberCode}
                        </Typography>
                      </Box>
                    </TableCell>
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
                    <TableCell>{member.directChildren}</TableCell>
                    <TableCell>{member.totalDownline}</TableCell>
                    <TableCell>
                      ₹{member.totalInvestment.toLocaleString()}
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
      </Paper>
    </Box>
  );
}

