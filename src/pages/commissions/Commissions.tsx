import { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  CircularProgress,
  Grid,
  Card,
  CardContent,
  TextField,
  InputAdornment,
} from '@mui/material';
import { Search, Clear } from '@mui/icons-material';
import {
  TrendingUp,
  Paid,
  Schedule,
} from '@mui/icons-material';
import { commissionApi } from '@/services/api';
import type { DirectCommission, PassiveCommission, InvestmentReturn, PaymentStatus } from '@/types';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`commission-tabpanel-${index}`}
      aria-labelledby={`commission-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

export default function Commissions() {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [memberCodeFilter, setMemberCodeFilter] = useState('');
  
  // Data states
  const [directCommissions, setDirectCommissions] = useState<DirectCommission[]>([]);
  const [passiveCommissions, setPassiveCommissions] = useState<PassiveCommission[]>([]);
  const [investmentReturns, setInvestmentReturns] = useState<InvestmentReturn[]>([]);
  
  // Pagination states
  const [directTotal, setDirectTotal] = useState(0);
  const [passiveTotal, setPassiveTotal] = useState(0);
  const [returnsTotal, setReturnsTotal] = useState(0);

  // Summary states
  const [directSummary] = useState({ paid: 0, pending: 0, scheduled: 0 });
  const [passiveSummary] = useState({ paid: 0, pending: 0, scheduled: 0 });
  const [returnsSummary] = useState({ paid: 0, pending: 0, nextDate: '' });

  useEffect(() => {
    fetchData();
  }, [tabValue, page, rowsPerPage, memberCodeFilter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        size: rowsPerPage,
      };

      // Add memberCode filter if provided
      if (memberCodeFilter.trim()) {
        params.memberCode = memberCodeFilter.trim();
      }

      if (tabValue === 0) {
        const response = await commissionApi.getDirectCommissions(params);
        const data = response.data.data;
        if (data) {
          setDirectCommissions(data.items);
          setDirectTotal(data.pagination.total);
        }
      } else if (tabValue === 1) {
        const response = await commissionApi.getPassiveCommissions(params);
        const data = response.data.data;
        if (data) {
          setPassiveCommissions(data.items);
          setPassiveTotal(data.pagination.total);
        }
      } else {
        const response = await commissionApi.getInvestmentReturns(params);
        const data = response.data.data;
        if (data) {
          setInvestmentReturns(data.items);
          setReturnsTotal(data.pagination.total);
        }
      }
    } catch (error) {
      console.error('Failed to fetch commissions', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: PaymentStatus): 'default' | 'warning' | 'success' | 'error' | 'info' => {
    switch (status) {
      case 'PENDING': return 'warning';
      case 'SCHEDULED': return 'info';
      case 'PAID': return 'success';
      case 'FAILED': return 'error';
      default: return 'default';
    }
  };

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    setPage(0);
  };

  const handleMemberCodeFilterChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setMemberCodeFilter(event.target.value);
    setPage(0); // Reset to first page when filter changes
  };

  const handleClearFilter = () => {
    setMemberCodeFilter('');
    setPage(0);
  };

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" mb={3}>
        Commissions & Returns
      </Typography>

      {/* Summary Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Total Paid
                  </Typography>
                  <Typography variant="h5" fontWeight="bold" color="success.main">
                    ₹{(directSummary.paid + passiveSummary.paid + returnsSummary.paid).toLocaleString()}
                  </Typography>
                </Box>
                <Paid sx={{ fontSize: 40, color: 'success.main', opacity: 0.3 }} />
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
                    Total Pending
                  </Typography>
                  <Typography variant="h5" fontWeight="bold" color="warning.main">
                    ₹{(directSummary.pending + passiveSummary.pending + returnsSummary.pending).toLocaleString()}
                  </Typography>
                </Box>
                <Schedule sx={{ fontSize: 40, color: 'warning.main', opacity: 0.3 }} />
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
                    Scheduled
                  </Typography>
                  <Typography variant="h5" fontWeight="bold" color="info.main">
                    ₹{(directSummary.scheduled + passiveSummary.scheduled).toLocaleString()}
                  </Typography>
                </Box>
                <TrendingUp sx={{ fontSize: 40, color: 'info.main', opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper elevation={2}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'stretch', md: 'center' }, 
            justifyContent: 'space-between', 
            p: 2, 
            pb: 0,
            gap: 2
          }}>
            <Tabs value={tabValue} onChange={handleTabChange} sx={{ flex: 1 }}>
              <Tab label="Direct Commissions" />
              <Tab label="Passive Commissions" />
              <Tab label="Investment Returns" />
            </Tabs>
            <Box sx={{ minWidth: { xs: '100%', md: 300 }, maxWidth: { xs: '100%', md: 300 } }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Filter by Member Code"
                value={memberCodeFilter}
                onChange={handleMemberCodeFilterChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                  endAdornment: memberCodeFilter ? (
                    <InputAdornment position="end">
                      <Box
                        component="button"
                        onClick={handleClearFilter}
                        sx={{
                          border: 'none',
                          background: 'transparent',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          padding: 0,
                          color: 'text.secondary',
                          '&:hover': { color: 'text.primary' },
                        }}
                      >
                        <Clear fontSize="small" />
                      </Box>
                    </InputAdornment>
                  ) : null,
                }}
              />
            </Box>
          </Box>
        </Box>

        {/* Direct Commissions */}
        <TabPanel value={tabValue} index={0}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Investment</TableCell>
                  <TableCell>Beneficiary</TableCell>
                  <TableCell>Commission Type</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Percentage</TableCell>
                  <TableCell>Calculated At</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Payout Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : directCommissions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      <Typography color="text.secondary">No direct commissions found</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  directCommissions.map((commission) => (
                    <TableRow key={commission.id} hover>
                      <TableCell>
                        <Typography variant="body2">
                          {commission.investment.investor}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          ₹{commission.investment.amount.toLocaleString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {commission.beneficiary?.memberCode || '-'}
                        </Typography>
                        {commission.beneficiary?.name && (
                          <Typography variant="caption" color="text.secondary">
                            {commission.beneficiary.name}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>{commission.commissionType}</TableCell>
                      <TableCell>
                        <Typography fontWeight="bold">
                          ₹{commission.amount.toLocaleString()}
                        </Typography>
                      </TableCell>
                      <TableCell>{commission.percentage}%</TableCell>
                      <TableCell>
                        {new Date(commission.calculatedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={commission.paymentStatus}
                          color={getStatusColor(commission.paymentStatus)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {commission.payoutBatch?.batchDate
                          ? new Date(commission.payoutBatch.batchDate).toLocaleDateString()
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
            count={directTotal}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
          />
        </TabPanel>

        {/* Passive Commissions */}
        <TabPanel value={tabValue} index={1}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Investment</TableCell>
                  <TableCell>Beneficiary</TableCell>
                  <TableCell>Upline Level</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Percentage</TableCell>
                  <TableCell>Month</TableCell>
                  <TableCell>Due Date</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : passiveCommissions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      <Typography color="text.secondary">No passive commissions found</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  passiveCommissions.map((commission) => (
                    <TableRow key={commission.id} hover>
                      <TableCell>
                        <Typography variant="body2">
                          {commission.investment.investor}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          ₹{commission.investment.amount.toLocaleString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {commission.beneficiary?.memberCode || '-'}
                        </Typography>
                        {commission.beneficiary?.name && (
                          <Typography variant="caption" color="text.secondary">
                            {commission.beneficiary.name}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>Level {commission.uplineLevel}</TableCell>
                      <TableCell>
                        <Typography fontWeight="bold">
                          ₹{commission.amount.toLocaleString()}
                        </Typography>
                      </TableCell>
                      <TableCell>{commission.percentage}%</TableCell>
                      <TableCell>Month {commission.monthNumber}</TableCell>
                      <TableCell>
                        {new Date(commission.dueDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={commission.paymentStatus}
                          color={getStatusColor(commission.paymentStatus)}
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={passiveTotal}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
          />
        </TabPanel>

        {/* Investment Returns */}
        <TabPanel value={tabValue} index={2}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Investment</TableCell>
                  <TableCell>Beneficiary</TableCell>
                  <TableCell>Month</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Due Date</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Paid At</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : investmentReturns.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      <Typography color="text.secondary">No investment returns found</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  investmentReturns.map((returnItem) => (
                    <TableRow key={returnItem.id} hover>
                      <TableCell>
                        <Typography variant="body2">
                          ₹{returnItem.investment.amount.toLocaleString()}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(returnItem.investment.investmentDate).toLocaleDateString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {returnItem.member?.memberCode || returnItem.beneficiary?.memberCode || '-'}
                        </Typography>
                        {(returnItem.member?.name || returnItem.beneficiary?.name) && (
                          <Typography variant="caption" color="text.secondary">
                            {returnItem.member?.name || returnItem.beneficiary?.name}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>Month {returnItem.monthNumber}</TableCell>
                      <TableCell>
                        <Typography fontWeight="bold">
                          ₹{returnItem.amount.toLocaleString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {new Date(returnItem.dueDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={returnItem.paymentStatus}
                          color={getStatusColor(returnItem.paymentStatus)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {returnItem.paidAt
                          ? new Date(returnItem.paidAt).toLocaleDateString()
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
            count={returnsTotal}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
          />
        </TabPanel>
      </Paper>
    </Box>
  );
}

