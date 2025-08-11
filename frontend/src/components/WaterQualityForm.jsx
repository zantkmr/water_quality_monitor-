import React, { useState, useRef } from 'react';
import {
  Grid, Box, TextField, MenuItem, Button, FormControl, InputLabel, Select,
  Paper, Typography, CircularProgress
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ResultsCard from './ResultsCard';

const initialState = {
  ph: '',
  Hardness: '',
  Solids: '',
  Chloramines: '',
  Sulfate: '',
  Conductivity: '',
  Organic_carbon: '',
  Trihalomethanes: '',
  Turbidity: '',
};

const languages = [
  { code: 'en', label: 'English' },
  { code: 'ta', label: 'Tamil' },
  { code: 'hi', label: 'Hindi' },
];

const WaterQualityForm = () => {
  const [formData, setFormData] = useState(initialState);
  const [mode, setMode] = useState('api');
  const [language, setLanguage] = useState('en');
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const synthRef = useRef(window.speechSynthesis);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    synthRef.current.cancel();

    const payload = {
      ...formData,
      mode,
      language,
    };

    try {
       const response = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error('Request failed');
      const data = await response.json();
      setResults(data);
    } catch (err) {
      console.error('Prediction error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFormData(initialState);
    setResults(null);
    synthRef.current.cancel();
  };

  return (
    <Box sx={{ flexGrow: 1, p: 4 }}>
      <Grid container spacing={4}>
        {/* LEFT: Form */}
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3 }} elevation={3}>
            {/* Back to Home */}
            <Button variant="text" onClick={() => navigate('/')}>
              ← Back to Home
            </Button>

            <Typography variant="h5" gutterBottom>
              Water Quality Prediction Form
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Please enter the water quality values. Required fields are marked with *.
            </Typography>

            {/* Mode and Language Select */}
            <Box display="flex" gap={2} mt={2} mb={3}>
              <FormControl fullWidth>
                <InputLabel>Mode</InputLabel>
                <Select
                  value={mode}
                  label="Mode"
                  onChange={(e) => setMode(e.target.value)}
                >
                  <MenuItem value="api">Online (API)</MenuItem>
                  <MenuItem value="local">Offline (Local LLM)</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel>Language</InputLabel>
                <Select
                  value={language}
                  label="Language"
                  onChange={(e) => setLanguage(e.target.value)}
                >
                  {languages.map((lang) => (
                    <MenuItem key={lang.code} value={lang.code}>{lang.label}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* FORM FIELDS */}
            <form onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                {Object.keys(formData).map((field) => (
                  <Grid item xs={12} sm={6} key={field}>
                    <TextField
                      fullWidth
                      name={field}
                      label={field}
                      value={formData[field]}
                      onChange={handleChange}
                      variant="outlined"
                      inputProps={{ inputMode: 'decimal', pattern: '[0-9.]*' }}
                    />
                  </Grid>
                ))}
              </Grid>

              {/* BUTTONS */}
              <Box mt={4}>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  fullWidth
                  disabled={isLoading}
                  startIcon={isLoading && <CircularProgress size={20} />}
                >
                  {isLoading ? 'Predicting...' : 'Submit'}
                </Button>

                <Button
                  variant="outlined"
                  fullWidth
                  sx={{ mt: 2 }}
                  onClick={handleReset}
                >
                  Reset
                </Button>
              </Box>
            </form>
          </Paper>
        </Grid>

        {/* RIGHT: Results */}
        <Grid item xs={12} md={7}>
          {results ? (
  <Box display="flex" flexDirection="column" gap={3}>
    <ResultsCard
      potable={results.potable}
      shapValues={results.shap_values}
      explanation={results.explanation}
      featureNames={[
        "ph", "Hardness", "Solids", "Chloramines",
        "Sulfate", "Conductivity", "Organic_carbon",
        "Trihalomethanes", "Turbidity"
      ]}
    />
  </Box>
) : (
  <Paper sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }} elevation={1}>
    <Typography variant="body1">
      Your prediction result will appear here once you submit the form.
    </Typography>
  </Paper>
)}

        </Grid>
      </Grid>
    </Box>
  );
};

export default WaterQualityForm;
