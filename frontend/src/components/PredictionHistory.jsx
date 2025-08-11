import React, { useEffect, useState } from 'react';
import {
  Container, Typography, Table, TableHead, TableRow, TableCell, TableBody,
  IconButton, CircularProgress, Dialog, DialogTitle, DialogContent
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ResultsCard from './ResultsCard';

const PredictionHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch('http://localhost:8000/history');
      const data = await res.json();
      setHistory(data);
    } catch (err) {
      console.error('History load failed', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    await fetch(`http://localhost:8000/history/${id}`, { method: 'DELETE' });
    setHistory(prev => prev.filter(entry => entry.id !== id));
  };

  const handleView = (entry) => {
    setSelected(entry);
  };

  return (
    <Container sx={{ mt: 5 }}>
      <Typography variant="h4" gutterBottom>
        Prediction History
      </Typography>

      {loading ? (
        <CircularProgress />
      ) : history.length === 0 ? (
        <Typography>No predictions found.</Typography>
      ) : (
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>pH</TableCell>
              <TableCell>Hardness</TableCell>
              <TableCell>Result</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {history.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell>{entry.id}</TableCell>
                <TableCell>{entry.ph}</TableCell>
                <TableCell>{entry.Hardness}</TableCell>
                <TableCell>
                  {entry.potable ? '✅ Safe' : '❌ Not Safe'}
                </TableCell>
                <TableCell>
                  <IconButton onClick={() => handleView(entry)}>
                    <VisibilityIcon />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(entry.id)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {/* View Modal */}
      <Dialog open={!!selected} onClose={() => setSelected(null)} fullWidth maxWidth="md">
        <DialogTitle>Prediction Details</DialogTitle>
        <DialogContent>
          {selected && (
            <ResultsCard
              potable={selected.potable}
              shapValues={selected.shap_values} // optional: preload with backend in future
              explanation={selected.explanation}
              featureNames={[
                "ph", "Hardness", "Solids", "Chloramines", "Sulfate",
                "Conductivity", "Organic_carbon", "Trihalomethanes", "Turbidity"
              ]}
              showControls={false} // disable re-speaking inside modal (for now)
            />
          )}
        </DialogContent>
      </Dialog>
    </Container>
  );
};

export default PredictionHistory;
