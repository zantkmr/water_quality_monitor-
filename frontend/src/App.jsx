import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './components/Home';
import WaterQualityForm from './components/WaterQualityForm';
import PredictionHistory from './components/PredictionHistory';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/predict" element={<WaterQualityForm />} />
        <Route path="/history" element={<PredictionHistory />} />
      </Routes>
    </Router>
  );
}

export default App;
