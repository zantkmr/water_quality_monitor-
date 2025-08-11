import React from 'react';
import { Container, Typography, Grid, Card, CardContent, Button, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const parameters = [
  { name: "pH", desc: "Measures acidity/basicity of water. Ideal range: 6.5–8.5." },
  { name: "Hardness", desc: "Indicates calcium/magnesium levels. Affects scaling." },
  { name: "Solids", desc: "Total dissolved solids (TDS). Impacts taste and health." },
  { name: "Chloramines", desc: "Disinfectant used in treatment. Should be within safe levels." },
  { name: "Sulfate", desc: "Occurs naturally. Excess may have laxative effects." },
  { name: "Conductivity", desc: "Measures ion concentration. Detects contamination." },
  { name: "Organic Carbon", desc: "Indicates organic pollutants. Can form harmful byproducts." },
  { name: "Trihalomethanes", desc: "Byproducts of chlorination. High levels can be harmful." },
  { name: "Turbidity", desc: "Clarity of water. High turbidity may hide microbes." },
];

const Home = () => {
  const navigate = useNavigate();

  return (
    <>
      {/* Hero Section */}
      <Box
        sx={{
          backgroundImage: 'url(/hero.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          height: 400,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          color: 'white',
          textAlign: 'center',
          px: 2,
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 1,
          },
          zIndex: 2,
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 2 }}>
          <Typography variant="h3" fontWeight="bold" color="white">
            Water Quality Monitoring System
          </Typography>
          <Typography variant="h6" mt={2} maxWidth="600px">
            Understand your water's safety with AI-powered predictions and real-time explainability.
          </Typography>
          <Button
            variant="contained"
            color="primary"
            size="large"
            sx={{ mt: 4 }}
            onClick={() => navigate('/predict')}
          >
            Start Prediction
          </Button>
        </Box>
      </Box>

      {/* Description Section */}
      <Container sx={{ py: 8 }}>
        <Typography variant="h4" align="center" gutterBottom>
          Why Water Quality Matters
        </Typography>
        <Typography variant="body1" align="center" maxWidth="md" mx="auto" paragraph>
          Clean water is essential to health. This system helps you analyze chemical properties of water
          to assess potability using a machine learning model and explainability techniques like SHAP.
        </Typography>

        <Typography variant="h5" mt={6} mb={3}>
          Parameters We Analyze:
        </Typography>

        <Grid container spacing={3}>
          {parameters.map((param, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card elevation={3}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {param.name}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {param.desc}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Global Water Crisis Facts Section */}
        <Typography variant="h5" mt={10} mb={3}>
          Why This Matters Globally
        </Typography>
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <img
             src="/facts.jpg"
             alt="Water crisis"
             style={{ width: '100%', borderRadius: 12 }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="body1" paragraph>
              💧 <strong>Over 2 billion people</strong> live in countries experiencing high water stress.
            </Typography>
            <Typography variant="body1" paragraph>
              🌍 By 2025, <strong>half of the world’s population</strong> will be living in water-stressed areas.
            </Typography>
            <Typography variant="body1" paragraph>
              🧪 Contaminated drinking water causes <strong>485,000 preventable deaths</strong> per year.
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Source: WHO, UN Water, World Bank
            </Typography>
          </Grid>
        </Grid>
      </Container>
    </>
  );
};

export default Home;
