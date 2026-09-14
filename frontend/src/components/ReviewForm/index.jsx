import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Paper from '@mui/material/Paper';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';

const REASONS = ['Injured', 'Orphaned', 'Displaced', 'Sick', 'Nest or eggs', 'Other'];

const WRMD_FORM_URL =
  'https://wrmd.org/embed/public-animal-report-form/9D9Nt4EneooYqSF2LIknuWWBCCtd799ujlYvMBqeNcv3xW7B/';

function normalize(data) {
  const d = data || {};
  return {
    common_name:                  d.common_name ?? '',
    found_at:                     d.found_at ?? '',
    rescuer_first_name:           d.rescuer_first_name ?? '',
    rescuer_last_name:            d.rescuer_last_name ?? '',
    rescuer_phone:                d.rescuer_phone ?? '',
    rescuer_address:              d.rescuer_address ?? '',
    rescuer_address_same_as_found: d.rescuer_address_same_as_found ?? false,
    address_found:                d.address_found ?? '',
    city_found:                   d.city_found ?? '',
    reasons_for_admission:        d.reasons_for_admission ?? '',
    notes_about_rescue:           d.notes_about_rescue ?? '',
    care_by_rescuer:              d.care_by_rescuer ?? '',
  };
}

function SectionLabel({ children }) {
  return (
    <Box sx={{ mt: 4, mb: 2 }}>
      <Typography
        variant="overline"
        sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.12em', fontSize: '0.7rem' }}
      >
        {children}
      </Typography>
      <Divider sx={{ mt: 0.75, borderColor: '#DDD5C0' }} />
    </Box>
  );
}

export default function ReviewForm({ initialData, warnings = [], onOpenWrmd, onBack }) {
  const [formData, setFormData] = useState(() => normalize(initialData));
  const [snackOpen, setSnackOpen] = useState(false);
  const [snackMsg, setSnackMsg]   = useState('');

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleCheck = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.checked }));
  };

  const handleDateChange = (field) => (value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value && value.isValid() ? value.format('YYYY-MM-DD') : '',
    }));
  };

  const handleOpenWrmd = () => {
    if (!formData.common_name.trim()) {
      setSnackMsg('Species / Common Name is required before opening the WRMD form.');
      setSnackOpen(true);
      return;
    }
    if (!formData.found_at.trim()) {
      setSnackMsg('Date Found is required before opening the WRMD form.');
      setSnackOpen(true);
      return;
    }
    onOpenWrmd(formData);
    window.open(WRMD_FORM_URL, '_blank', 'noopener,noreferrer');
  };

  return (
    <Box sx={{ px: { xs: 2, sm: 0 }, pb: 6 }}>
      <Typography variant="h6" gutterBottom sx={{ color: 'primary.dark', mb: 0.5 }}>
        Review Extracted Data
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.7 }}>
        Review and correct the fields below, then click <strong>Open WRMD Form</strong> to submit.
        Keep this tab open as a reference while you fill the WRMD form.
      </Typography>

      {warnings.length > 0 && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          <AlertTitle sx={{ fontWeight: 700 }}>Some fields need your attention</AlertTitle>
          <Box component="ul" sx={{ m: 0, pl: 2 }}>
            {warnings.map((w, i) => <li key={i}>{w}</li>)}
          </Box>
        </Alert>
      )}

      <Paper
        variant="outlined"
        sx={{ borderColor: '#DDD5C0', borderRadius: 3, bgcolor: '#FDFAF4', p: { xs: 2, sm: 3 } }}
      >
        {/* ── Animal ──────────────────────────────────────────────────── */}
        <SectionLabel>Animal</SectionLabel>
        <Grid container spacing={2}>
          <Grid size={12}>
            <TextField
              label="Species / Common Name *"
              value={formData.common_name}
              onChange={handleChange('common_name')}
              fullWidth
              required
              placeholder="e.g. Eastern Box Turtle"
            />
          </Grid>
          <Grid size={12}>
            <DatePicker
              label="Date Found *"
              value={formData.found_at ? dayjs(formData.found_at) : null}
              onChange={handleDateChange('found_at')}
              slotProps={{ textField: { fullWidth: true, required: true } }}
            />
          </Grid>
          <Grid size={12}>
            <FormControl fullWidth>
              <InputLabel>Reason for Admission</InputLabel>
              <Select
                value={formData.reasons_for_admission}
                onChange={handleChange('reasons_for_admission')}
                label="Reason for Admission"
              >
                <MenuItem value=""><em>Select a reason</em></MenuItem>
                {REASONS.map((r) => (
                  <MenuItem key={r} value={r}>{r}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        {/* ── Where Found ─────────────────────────────────────────────── */}
        <SectionLabel>Where Found</SectionLabel>
        <Grid container spacing={2}>
          <Grid size={12}>
            <TextField
              label="Address or Landmark"
              value={formData.address_found}
              onChange={handleChange('address_found')}
              fullWidth
              placeholder="e.g. 318 Birch Hills Rd"
            />
          </Grid>
          <Grid size={12}>
            <TextField
              label="City or County"
              value={formData.city_found}
              onChange={handleChange('city_found')}
              fullWidth
              placeholder="e.g. Chesapeake"
            />
          </Grid>
        </Grid>

        {/* ── Rescuer ──────────────────────────────────────────────────── */}
        <SectionLabel>Rescuer</SectionLabel>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="First Name"
              value={formData.rescuer_first_name}
              onChange={handleChange('rescuer_first_name')}
              fullWidth
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Last Name"
              value={formData.rescuer_last_name}
              onChange={handleChange('rescuer_last_name')}
              fullWidth
            />
          </Grid>
          <Grid size={12}>
            <TextField
              label="Phone"
              value={formData.rescuer_phone}
              onChange={handleChange('rescuer_phone')}
              fullWidth
              inputProps={{ inputMode: 'tel' }}
            />
          </Grid>
          <Grid size={12}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={formData.rescuer_address_same_as_found}
                  onChange={handleCheck('rescuer_address_same_as_found')}
                  color="primary"
                />
              }
              label="Rescuer address is the same as where the animal was found"
            />
          </Grid>
          {!formData.rescuer_address_same_as_found && (
            <Grid size={12}>
              <TextField
                label="Rescuer Street Address"
                value={formData.rescuer_address}
                onChange={handleChange('rescuer_address')}
                fullWidth
              />
            </Grid>
          )}
        </Grid>

        {/* ── Circumstances ────────────────────────────────────────────── */}
        <SectionLabel>Circumstances</SectionLabel>
        <Grid container spacing={2}>
          <Grid size={12}>
            <TextField
              label="What Happened"
              value={formData.notes_about_rescue}
              onChange={handleChange('notes_about_rescue')}
              fullWidth
              multiline
              rows={3}
              placeholder="Describe how the animal was found and its condition…"
            />
          </Grid>
          <Grid size={12}>
            <TextField
              label="Food or Water Given"
              value={formData.care_by_rescuer}
              onChange={handleChange('care_by_rescuer')}
              fullWidth
              placeholder="Leave blank if none was given"
            />
          </Grid>
        </Grid>
      </Paper>

      {/* ── Actions ──────────────────────────────────────────────────────── */}
      <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
        <Button
          variant="outlined"
          color="primary"
          size="large"
          onClick={onBack}
          sx={{ py: 1.5, minWidth: 160 }}
        >
          Upload New Photo
        </Button>
        <Button
          variant="contained"
          color="primary"
          fullWidth
          size="large"
          onClick={handleOpenWrmd}
          endIcon={<OpenInNewIcon />}
          sx={{ py: 1.5, fontSize: '1rem' }}
        >
          Open WRMD Form
        </Button>
      </Box>

      <Snackbar
        open={snackOpen}
        autoHideDuration={4000}
        onClose={() => setSnackOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="error" onClose={() => setSnackOpen(false)}>{snackMsg}</Alert>
      </Snackbar>
    </Box>
  );
}
