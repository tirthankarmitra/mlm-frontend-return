import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Alert,
  CircularProgress,
  MenuItem,
  InputAdornment,
  Card,
  CardContent,
  CardActionArea,
  Chip,
} from '@mui/material';
import { ArrowBack, Save } from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { investmentApi } from '@/services/api';
import { useAppSelector } from '@/store/hooks';
import { toast } from 'react-hot-toast';
import { useDropzone } from 'react-dropzone';
import type { InvestmentPackage } from '@/types';

const validationSchema = Yup.object({
  packageId: Yup.string().required('Please select an investment package'),
  amount: Yup.number().required('Amount is required'),
  paymentMethod: Yup.string().required('Payment method is required'),
  paymentReference: Yup.string().required('Payment reference is required'),
  memberCode: Yup.string(),
  notes: Yup.string(),
});

export default function CreateInvestment() {
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const isAdmin = user?.role === 'ADMIN';
  const [loading, setLoading] = useState(false);
  const [packagesLoading, setPackagesLoading] = useState(true);
  const [packages, setPackages] = useState<InvestmentPackage[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<InvestmentPackage | null>(null);
  const [paymentProofFile, setPaymentProofFile] = useState<File | null>(null);

  // Fetch available investment packages
  useEffect(() => {
    const fetchPackages = async () => {
      try {
        setPackagesLoading(true);
        const response = await investmentApi.getInvestmentPackages();
        if (response.data.data) {
          // Filter only active packages
          const activePackages = response.data.data.filter(pkg => pkg.isActive);
          setPackages(activePackages);
        }
      } catch (err: any) {
        toast.error('Failed to load investment packages');
        console.error('Error fetching packages:', err);
      } finally {
        setPackagesLoading(false);
      }
    };

    fetchPackages();
  }, []);

  const formik = useFormik({
    initialValues: {
      packageId: '',
      amount: '',
      paymentMethod: '',
      paymentReference: '',
      memberCode: '',
      notes: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        setLoading(true);

        // Convert file to base64 if provided
        let paymentProofBase64 = '';
        if (paymentProofFile) {
          paymentProofBase64 = await fileToBase64(paymentProofFile);
        }

        // Determine memberCode:
        // - For admin: use entered memberCode if provided, otherwise current user's memberCode
        // - For non-admin: always use current user's memberCode
        const memberCode = isAdmin && values.memberCode?.trim()
          ? values.memberCode.trim()
          : (user?.memberCode || undefined);

        // Build request body - packageId and amount are required, amount must match package
        const investmentData: {
          packageId: string;
          amount: number;
          paymentMethod: string;
          paymentReference: string;
          paymentProofBase64?: string;
          notes?: string;
          memberCode?: string;
        } = {
          packageId: values.packageId,
          amount: Number(values.amount),
          paymentMethod: values.paymentMethod,
          paymentReference: values.paymentReference,
        };

        // Add optional fields to request body
        if (paymentProofBase64) {
          investmentData.paymentProofBase64 = paymentProofBase64;
        }
        if (values.notes?.trim()) {
          investmentData.notes = values.notes.trim();
        }
        // Always include memberCode in request body when available
        if (memberCode) {
          investmentData.memberCode = memberCode;
        }

        await investmentApi.createInvestment(investmentData);

        toast.success('Investment submitted successfully! Awaiting admin approval.');
        navigate('/investments');
      } catch (err: any) {
        toast.error(err.response?.data?.error?.message || 'Failed to create investment');
      } finally {
        setLoading(false);
      }
    },
  });

  // Handle package selection
  const handlePackageSelect = (pkg: InvestmentPackage) => {
    setSelectedPackage(pkg);
    formik.setFieldValue('packageId', pkg.id);
    formik.setFieldValue('amount', pkg.amount.toString());
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg'],
      'application/pdf': ['.pdf'],
    },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024, // 5MB
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        setPaymentProofFile(acceptedFiles[0]);
      }
    },
  });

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
          Create New Investment
        </Typography>
      </Box>

      <Paper elevation={2} sx={{ p: 4, maxWidth: 1000, mx: 'auto' }}>
        <Alert severity="info" sx={{ mb: 3 }}>
          <Typography variant="body2" fontWeight="bold" gutterBottom>
            Investment Package Selection
          </Typography>
          <Typography variant="body2">
            Please select an investment package from the available options below. The amount is fixed for each package and cannot be modified.
          </Typography>
        </Alert>

        <form onSubmit={formik.handleSubmit}>
          <Grid container spacing={3}>
            {/* Member Code Input for Admin */}
            {isAdmin && (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  id="memberCode"
                  name="memberCode"
                  label="Member Code (Optional)"
                  placeholder="Enter member code or leave empty to create for yourself"
                  value={formik.values.memberCode}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.memberCode && Boolean(formik.errors.memberCode)}
                  helperText={formik.touched.memberCode && formik.errors.memberCode ? formik.errors.memberCode : "Enter a member code to create investment on their behalf, or leave empty for yourself"}
                />
              </Grid>
            )}

            {/* Investment Package Selection */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Select Investment Package *
              </Typography>
              {packagesLoading ? (
                <Box display="flex" justifyContent="center" p={4}>
                  <CircularProgress />
                </Box>
              ) : packages.length === 0 ? (
                <Alert severity="warning">
                  No investment packages available at the moment. Please contact support.
                </Alert>
              ) : (
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  {packages.map((pkg) => {
                    const isSelected = selectedPackage?.id === pkg.id;
                    const monthlyReturn = (pkg.amount * pkg.monthlyReturnRate) / 100;
                    const totalReturn = monthlyReturn * pkg.durationMonths;
                    const totalReturnPercentage = (totalReturn / pkg.amount) * 100;

                    return (
                      <Grid item xs={12} sm={6} md={4} key={pkg.id}>
                        <Card
                          sx={{
                            border: isSelected ? 2 : 1,
                            borderColor: isSelected ? 'primary.main' : 'divider',
                            backgroundColor: isSelected ? 'action.selected' : 'background.paper',
                            transition: 'all 0.2s',
                            '&:hover': {
                              borderColor: 'primary.main',
                              boxShadow: 2,
                            },
                          }}
                        >
                          <CardActionArea onClick={() => handlePackageSelect(pkg)}>
                            <CardContent>
                              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                                <Typography variant="h6" fontWeight="bold">
                                  {pkg.name}
                                </Typography>
                                {isSelected && (
                                  <Chip label="Selected" color="primary" size="small" />
                                )}
                              </Box>
                              <Typography variant="h5" color="primary" fontWeight="bold" gutterBottom>
                                ₹{pkg.amount.toLocaleString('en-IN')}
                              </Typography>
                              {pkg.description && (
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                  {pkg.description}
                                </Typography>
                              )}
                              <Box mt={2}>
                                <Typography variant="body2" gutterBottom>
                                  <strong>Monthly Return:</strong> {pkg.monthlyReturnRate}% (₹{monthlyReturn.toLocaleString('en-IN', { maximumFractionDigits: 2 })})
                                </Typography>
                                <Typography variant="body2" gutterBottom>
                                  <strong>Duration:</strong> {pkg.durationMonths} months
                                </Typography>
                                <Typography variant="body2" color="success.main" fontWeight="bold">
                                  <strong>Total Return:</strong> ₹{totalReturn.toLocaleString('en-IN', { maximumFractionDigits: 2 })} ({totalReturnPercentage.toFixed(1)}%)
                                </Typography>
                              </Box>
                            </CardContent>
                          </CardActionArea>
                        </Card>
                      </Grid>
                    );
                  })}
                </Grid>
              )}
              {formik.touched.packageId && formik.errors.packageId && (
                <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
                  {formik.errors.packageId}
                </Typography>
              )}
            </Grid>

            {/* Selected Package Amount Display (Read-only) */}
            {selectedPackage && (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  id="amount"
                  name="amount"
                  label="Investment Amount"
                  value={formik.values.amount}
                  InputProps={{
                    startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    readOnly: true,
                  }}
                  helperText="Amount is fixed based on selected package"
                  sx={{
                    '& .MuiInputBase-input': {
                      backgroundColor: 'action.disabledBackground',
                    },
                  }}
                />
              </Grid>
            )}

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                id="paymentMethod"
                name="paymentMethod"
                label="Payment Method"
                value={formik.values.paymentMethod}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.paymentMethod && Boolean(formik.errors.paymentMethod)}
                helperText={formik.touched.paymentMethod && formik.errors.paymentMethod}
              >
                <MenuItem value="BANK_TRANSFER">Bank Transfer</MenuItem>
                <MenuItem value="CASH">Cash</MenuItem>
                <MenuItem value="CHEQUE">Cheque</MenuItem>
                <MenuItem value="UPI">UPI</MenuItem>
                <MenuItem value="OTHER">Other</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                id="paymentReference"
                name="paymentReference"
                label="Payment Reference"
                placeholder="Transaction ID / Reference Number"
                value={formik.values.paymentReference}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.paymentReference && Boolean(formik.errors.paymentReference)}
                helperText={formik.touched.paymentReference && formik.errors.paymentReference}
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Payment Proof (Optional)
              </Typography>
              <Box
                {...getRootProps()}
                sx={{
                  border: '2px dashed',
                  borderColor: isDragActive ? 'primary.main' : 'divider',
                  borderRadius: 2,
                  p: 3,
                  textAlign: 'center',
                  cursor: 'pointer',
                  backgroundColor: isDragActive ? 'action.hover' : 'background.paper',
                  transition: 'all 0.2s',
                }}
              >
                <input {...getInputProps()} />
                {paymentProofFile ? (
                  <Typography>
                    Selected: {paymentProofFile.name}
                  </Typography>
                ) : (
                  <Typography color="text.secondary">
                    {isDragActive
                      ? 'Drop the file here...'
                      : 'Drag & drop payment proof here, or click to select'}
                    <br />
                    <Typography variant="caption">
                      Supported: PDF, JPG, PNG (Max 5MB)
                    </Typography>
                  </Typography>
                )}
              </Box>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                id="notes"
                name="notes"
                label="Notes (Optional)"
                value={formik.values.notes}
                onChange={formik.handleChange}
                placeholder="Additional information..."
              />
            </Grid>

            <Grid item xs={12}>
              <Box display="flex" gap={2} justifyContent="flex-end">
                <Button
                  variant="outlined"
                  onClick={() => navigate('/investments')}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={20} /> : <Save />}
                >
                  {loading ? 'Submitting...' : 'Submit Investment'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
}

