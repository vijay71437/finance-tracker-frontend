import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box, Card, TextField, Button, Typography, InputAdornment,
  IconButton, CircularProgress, Divider, Grid, MenuItem,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { registerUser, selectAuth } from '../store/slices/authSlice';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD'];
const TIMEZONES = ['UTC', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Asia/Kolkata', 'Asia/Tokyo'];

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector(selectAuth);
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', currency: 'USD', timezone: 'UTC',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required';
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 8) e.password = 'Min 8 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const result = await dispatch(registerUser(form));
    if (registerUser.fulfilled.match(result)) navigate('/dashboard');
  };

  return (
    <Box sx={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: '#070B14', p: 2,
      position: 'relative', overflow: 'hidden',
      '&::before': {
        content: '""', position: 'absolute', top: '-20%', right: '-10%',
        width: '50%', height: '60%',
        background: 'radial-gradient(ellipse, rgba(124,106,245,0.08) 0%, transparent 70%)',
      },
    }}>
      <Card sx={{
        width: '100%', maxWidth: 460, p: 4,
        background: '#0D1526', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 4,
      }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
          <Box sx={{
            width: 52, height: 52, borderRadius: 3,
            background: 'linear-gradient(135deg, #00D4AA, #7C6AF5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, mb: 2,
          }}>💰</Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>Create your account</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Start tracking your finances today
          </Typography>
        </Box>

        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField label="Full Name" value={form.fullName} onChange={set('fullName')}
            error={!!errors.fullName} helperText={errors.fullName} fullWidth />

          <TextField label="Email address" type="email" value={form.email} onChange={set('email')}
            error={!!errors.email} helperText={errors.email} fullWidth />

          <TextField
            label="Password"
            type={showPassword ? 'text' : 'password'}
            value={form.password} onChange={set('password')}
            error={!!errors.password} helperText={errors.password || 'Minimum 8 characters'}
            fullWidth
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword(!showPassword)} size="small">
                    {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField select label="Currency" value={form.currency} onChange={set('currency')} fullWidth>
                {CURRENCIES.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField select label="Timezone" value={form.timezone} onChange={set('timezone')} fullWidth>
                {TIMEZONES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
            </Grid>
          </Grid>

          <Button type="submit" variant="contained" fullWidth disabled={loading}
            sx={{ mt: 1, py: 1.25, fontSize: '1rem' }}>
            {loading ? <CircularProgress size={22} color="inherit" /> : 'Create Account'}
          </Button>
        </Box>

        <Divider sx={{ my: 3, borderColor: 'divider' }} />

        <Typography variant="body2" align="center" sx={{ color: 'text.secondary' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#00D4AA', textDecoration: 'none', fontWeight: 600 }}>
            Sign in
          </Link>
        </Typography>
      </Card>
    </Box>
  );
}
