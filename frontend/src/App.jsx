import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import logo from './assets/logo.png';
import UploadForm from './components/UploadForm';
import ReviewForm from './components/ReviewForm';

const WRMD_FORM_URL =
  'https://wrmd.org/embed/public-animal-report-form/9D9Nt4EneooYqSF2LIknuWWBCCtd799ujlYvMBqeNcv3xW7B/';

// ── Step indicator ────────────────────────────────────────────────────────────
const STEPS = ['Upload Photo', 'Review Data', 'Fill WRMD Form'];

function StepIndicator({ currentStep }) {
  const stepIndex = { upload: 0, review: 1, reference: 2 }[currentStep] ?? 0;
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 0, mb: 4 }}>
      {STEPS.map((label, i) => {
        const done   = i < stepIndex;
        const active = i === stepIndex;
        return (
          <React.Fragment key={label}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
              <Box
                sx={{
                  width: 28, height: 28, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  bgcolor: done ? 'primary.light' : active ? 'primary.main' : '#EDE7D5',
                  color: done || active ? '#fff' : 'text.disabled',
                  fontWeight: 700, fontSize: '0.75rem',
                  border: active ? '2px solid' : '2px solid transparent',
                  borderColor: active ? 'primary.dark' : 'transparent',
                  transition: 'all 0.25s ease',
                }}
              >
                {done ? '✓' : i + 1}
              </Box>
              <Typography
                variant="caption"
                sx={{
                  fontWeight: active ? 700 : 500,
                  color: active ? 'primary.main' : done ? 'primary.light' : 'text.disabled',
                  fontSize: '0.65rem', letterSpacing: '0.03em', whiteSpace: 'nowrap',
                }}
              >
                {label}
              </Typography>
            </Box>
            {i < STEPS.length - 1 && (
              <Box
                sx={{
                  width: 40, height: 2,
                  bgcolor: i < stepIndex ? 'primary.light' : '#DDD5C0',
                  mx: 0.5, mb: 1.8, borderRadius: 1,
                  transition: 'background-color 0.25s ease',
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </Box>
  );
}

// ── Reference card shown after opening WRMD ───────────────────────────────────
function ReferenceView({ data, onReset }) {
  const fields = [
    { label: 'Species',        value: data.common_name },
    { label: 'Date Found',     value: data.found_at },
    { label: 'Reason',         value: data.reasons_for_admission },
    { label: 'Address Found',  value: data.address_found },
    { label: 'City / County',  value: data.city_found },
    { label: 'First Name',     value: data.rescuer_first_name },
    { label: 'Last Name',      value: data.rescuer_last_name },
    { label: 'Phone',          value: data.rescuer_phone },
    { label: 'Address',        value: data.rescuer_address_same_as_found ? 'Same as found' : data.rescuer_address },
    { label: 'What Happened',  value: data.notes_about_rescue },
    { label: 'Food / Water',   value: data.care_by_rescuer },
  ].filter((f) => f.value);

  return (
    <Container maxWidth="sm">
      <Box sx={{ py: 2 }}>
        <Typography variant="h6" sx={{ color: 'primary.dark', mb: 0.5 }}>
          📋 Reference Card
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.7 }}>
          The WRMD form opened in a new tab. Use this reference while you fill it in.
        </Typography>

        <Button
          variant="outlined"
          color="primary"
          endIcon={<OpenInNewIcon />}
          href={WRMD_FORM_URL}
          target="_blank"
          rel="noopener noreferrer"
          sx={{ mb: 3 }}
        >
          Re-open WRMD Form
        </Button>

        <Paper
          variant="outlined"
          sx={{ borderColor: '#DDD5C0', borderRadius: 3, bgcolor: '#FDFAF4', overflow: 'hidden' }}
        >
          {fields.map((f, i) => (
            <React.Fragment key={f.label}>
              {i > 0 && <Divider sx={{ borderColor: '#EDE7D5' }} />}
              <Box sx={{ display: 'flex', px: 2.5, py: 1.5, gap: 2 }}>
                <Typography
                  variant="caption"
                  sx={{
                    width: 120, flexShrink: 0, color: 'text.disabled',
                    fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase',
                    fontSize: '0.65rem', pt: 0.2,
                  }}
                >
                  {f.label}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.primary', lineHeight: 1.5 }}>
                  {f.value}
                </Typography>
              </Box>
            </React.Fragment>
          ))}
        </Paper>

        <Button
          variant="contained"
          color="primary"
          size="large"
          onClick={onReset}
          sx={{ mt: 3, minWidth: 220, py: 1.5 }}
        >
          Start New Intake
        </Button>
      </Box>
    </Container>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [step, setStep] = useState('upload'); // 'upload' | 'review' | 'reference'
  const [extractedData, setExtractedData] = useState(null);
  const [extractionWarnings, setExtractionWarnings] = useState([]);
  const [submittedData, setSubmittedData] = useState(null);

  const handleExtracted = (data, warnings = []) => {
    setExtractedData(data);
    setExtractionWarnings(warnings);
    setStep('review');
  };

  const handleOpenWrmd = (data) => {
    setSubmittedData(data);
    setStep('reference');
  };

  const handleReset = () => {
    setExtractedData(null);
    setExtractionWarnings([]);
    setSubmittedData(null);
    setStep('upload');
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>

      {/* ── Hero Header ────────────────────────────────────────────────── */}
      <Box
        sx={{
          bgcolor: '#FDFAF4', borderBottom: '1px solid #DDD5C0',
          boxShadow: '0 1px 6px rgba(60,50,20,0.07)',
          py: { xs: 2.5, sm: 3 }, px: 2,
        }}
      >
        <Container maxWidth="md">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 2, sm: 2.5 } }}>
            <Box
              component="img"
              src={logo}
              alt="SERC — Southeastern Reptile Conservation"
              sx={{
                height: { xs: 64, sm: 80 }, width: { xs: 64, sm: 80 },
                borderRadius: '50%', objectFit: 'cover', flexShrink: 0,
                boxShadow: '0 2px 12px rgba(60,50,20,0.18)', border: '2px solid #DDD5C0',
              }}
            />
            <Box>
              <Typography
                variant="h5"
                fontWeight={800}
                sx={{ color: 'primary.dark', fontSize: { xs: '1.15rem', sm: '1.35rem' }, lineHeight: 1.2, letterSpacing: '-0.01em' }}
              >
                Wildlife Intake
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: 'text.secondary', fontSize: { xs: '0.78rem', sm: '0.85rem' }, fontWeight: 500, letterSpacing: '0.03em', mt: 0.3 }}
              >
                SERC
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: 'secondary.main', fontWeight: 600, fontSize: '0.7rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}
              >
                Protecting Native Species
              </Typography>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* ── Main content ───────────────────────────────────────────────── */}
      <Container maxWidth="md">
        <Box sx={{ pt: 4, pb: 8, px: { xs: 0, sm: 0 } }}>
          <StepIndicator currentStep={step} />

          {step === 'upload' && <UploadForm onExtracted={handleExtracted} />}

          {step === 'review' && (
            <ReviewForm
              initialData={extractedData}
              warnings={extractionWarnings}
              onOpenWrmd={handleOpenWrmd}
              onBack={handleReset}
            />
          )}

          {step === 'reference' && (
            <ReferenceView data={submittedData} onReset={handleReset} />
          )}
        </Box>
      </Container>

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <Box
        component="footer"
        sx={{ borderTop: '1px solid #DDD5C0', py: 2, px: 2, textAlign: 'center', bgcolor: '#FDFAF4' }}
      >
        <Typography variant="caption" color="text.disabled">
          © SERC · Southeastern Reptile Conservation · Licensed Wildlife Rehabilitators · Virginia
        </Typography>
      </Box>
    </Box>
  );
}
