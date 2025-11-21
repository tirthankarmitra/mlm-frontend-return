import { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  TextField,
  Button,
  CircularProgress,
  Alert,
  Divider,
  Avatar,
  Chip,
} from '@mui/material';
import { Save, Edit } from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { memberApi } from '@/services/api';
import { useAppDispatch } from '@/store/hooks';
import { updateUser } from '@/store/slices/authSlice';
import type { Member } from '@/types';
import { toast } from 'react-hot-toast';

const validationSchema = Yup.object({
  firstName: Yup.string().required('First name is required'),
  lastName: Yup.string().required('Last name is required'),
  phone: Yup.string().required('Phone is required'),
  address: Yup.string(),
  city: Yup.string(),
  state: Yup.string(),
  bankAccountName: Yup.string(),
  bankAccountNumber: Yup.string(),
  bankName: Yup.string(),
});

export default function Profile() {
  const dispatch = useAppDispatch();
  // User data is available via member state after fetchProfile
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [member, setMember] = useState<Member | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await memberApi.getMe();
      setMember(response.data.data || null);
    } catch (error) {
      console.error('Failed to fetch profile', error);
    } finally {
      setLoading(false);
    }
  };

  const formik = useFormik({
    initialValues: {
      firstName: member?.firstName || '',
      lastName: member?.lastName || '',
      phone: member?.phone || '',
      address: '',
      city: '',
      state: '',
      bankAccountName: member?.bankDetails?.accountName || '',
      bankAccountNumber: member?.bankDetails?.accountNumber || '',
      bankName: member?.bankDetails?.bankName || '',
    },
    enableReinitialize: true,
    validationSchema,
    onSubmit: async (values) => {
      if (!member) return;

      try {
        setSaving(true);
        await memberApi.updateMember(member.id, values);
        
        // Update user in Redux store
        dispatch(updateUser({
          firstName: values.firstName,
          lastName: values.lastName,
        }));

        toast.success('Profile updated successfully');
        setEditing(false);
        fetchProfile();
      } catch (error: any) {
        toast.error(error.response?.data?.error?.message || 'Failed to update profile');
      } finally {
        setSaving(false);
      }
    },
  });

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (!member) {
    return <Alert severity="error">Profile not found</Alert>;
  }

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" mb={3}>
        My Profile
      </Typography>

      <Grid container spacing={3}>
        {/* Profile Header */}
        <Grid item xs={12}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Box display="flex" alignItems="center" gap={3}>
              <Avatar
                sx={{
                  width: 100,
                  height: 100,
                  bgcolor: 'primary.main',
                  fontSize: 40,
                }}
              >
                {member.firstName?.[0]}{member.lastName?.[0]}
              </Avatar>
              <Box flexGrow={1}>
                <Typography variant="h5" fontWeight="bold">
                  {member.firstName} {member.lastName}
                </Typography>
                <Box display="flex" gap={1} mt={1}>
                  <Chip label={member.memberCode} color="primary" size="small" />
                  <Chip label={member.memberType} color="secondary" size="small" />
                  <Chip label={`Level ${member.level}`} size="small" />
                  <Chip
                    label={member.status}
                    color={member.status === 'ACTIVE' ? 'success' : 'warning'}
                    size="small"
                  />
                </Box>
              </Box>
              {!editing && (
                <Button
                  variant="outlined"
                  startIcon={<Edit />}
                  onClick={() => setEditing(true)}
                >
                  Edit Profile
                </Button>
              )}
            </Box>
          </Paper>
        </Grid>

        {/* Profile Details */}
        <Grid item xs={12}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <form onSubmit={formik.handleSubmit}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    Personal Information
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    id="firstName"
                    name="firstName"
                    label="First Name"
                    value={formik.values.firstName}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.firstName && Boolean(formik.errors.firstName)}
                    helperText={formik.touched.firstName && formik.errors.firstName}
                    disabled={!editing}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    id="lastName"
                    name="lastName"
                    label="Last Name"
                    value={formik.values.lastName}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.lastName && Boolean(formik.errors.lastName)}
                    helperText={formik.touched.lastName && formik.errors.lastName}
                    disabled={!editing}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    id="email"
                    label="Email"
                    value={member.email}
                    disabled
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    id="phone"
                    name="phone"
                    label="Phone"
                    value={formik.values.phone}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.phone && Boolean(formik.errors.phone)}
                    helperText={formik.touched.phone && formik.errors.phone}
                    disabled={!editing}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    id="address"
                    name="address"
                    label="Address"
                    value={formik.values.address}
                    onChange={formik.handleChange}
                    disabled={!editing}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    id="city"
                    name="city"
                    label="City"
                    value={formik.values.city}
                    onChange={formik.handleChange}
                    disabled={!editing}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    id="state"
                    name="state"
                    label="State"
                    value={formik.values.state}
                    onChange={formik.handleChange}
                    disabled={!editing}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                    Bank Details
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    id="bankAccountName"
                    name="bankAccountName"
                    label="Account Holder Name"
                    value={formik.values.bankAccountName}
                    onChange={formik.handleChange}
                    disabled={!editing}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    id="bankAccountNumber"
                    name="bankAccountNumber"
                    label="Account Number"
                    value={formik.values.bankAccountNumber}
                    onChange={formik.handleChange}
                    disabled={!editing}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    id="bankName"
                    name="bankName"
                    label="Bank Name"
                    value={formik.values.bankName}
                    onChange={formik.handleChange}
                    disabled={!editing}
                  />
                </Grid>

                {editing && (
                  <Grid item xs={12}>
                    <Box display="flex" gap={2} justifyContent="flex-end">
                      <Button
                        variant="outlined"
                        onClick={() => {
                          setEditing(false);
                          formik.resetForm();
                        }}
                        disabled={saving}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        variant="contained"
                        disabled={saving}
                        startIcon={saving ? <CircularProgress size={20} /> : <Save />}
                      >
                        {saving ? 'Saving...' : 'Save Changes'}
                      </Button>
                    </Box>
                  </Grid>
                )}
              </Grid>
            </form>
          </Paper>
        </Grid>

        {/* Additional Info */}
        {member.parent && (
          <Grid item xs={12} md={6}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Sponsor Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Name
                </Typography>
                <Typography variant="body1" fontWeight="bold" mb={2}>
                  {member.parent.name}
                </Typography>
                
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Member Code
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {member.parent.memberCode}
                </Typography>
              </Box>
            </Paper>
          </Grid>
        )}

        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Account Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Box>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                KYC Verified
              </Typography>
              <Chip
                label={member.kycVerified ? 'Verified' : 'Not Verified'}
                color={member.kycVerified ? 'success' : 'warning'}
                size="small"
                sx={{ mb: 2 }}
              />

              <Typography variant="body2" color="text.secondary" gutterBottom>
                Member Since
              </Typography>
              <Typography variant="body1" fontWeight="bold" mb={2}>
                {new Date(member.createdAt).toLocaleDateString()}
              </Typography>

              {member.activationDate && (
                <>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Activation Date
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {new Date(member.activationDate).toLocaleDateString()}
                  </Typography>
                </>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

