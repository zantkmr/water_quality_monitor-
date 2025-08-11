import PropTypes from "prop-types";
import React, { useRef, useState, useEffect } from "react";
import {
  Card, CardContent, Typography, IconButton, Box
} from "@mui/material";
import {
  BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from "recharts";
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import StopIcon from '@mui/icons-material/Stop';

function ResultsCard({ potable, shapValues, explanation, featureNames }) {
  const chartData = featureNames.map((name, i) => ({
    name,
    value: shapValues[i] ?? 0
  }));

  const synthRef = useRef(window.speechSynthesis);
  const utteranceRef = useRef(null);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);

  const speak = () => {
    if (synthRef.current.speaking) synthRef.current.cancel();
    utteranceRef.current = new SpeechSynthesisUtterance(explanation);
    utteranceRef.current.lang = 'en-US'; // or dynamically based on language prop
    synthRef.current.speak(utteranceRef.current);
    setSpeaking(true);
    setPaused(false);
  };

  const pause = () => {
    if (synthRef.current.speaking && !synthRef.current.paused) {
      synthRef.current.pause();
      setPaused(true);
    }
  };

  const resume = () => {
    if (synthRef.current.paused) {
      synthRef.current.resume();
      setPaused(false);
    }
  };

  const stop = () => {
    synthRef.current.cancel();
    setSpeaking(false);
    setPaused(false);
  };

  useEffect(() => {
    return () => stop(); // stop on unmount
  }, []);

  return (
    <Card className="mt-6 shadow-xl p-6 rounded-2xl bg-gray-50">
      <CardContent>
        <Typography variant="h5" color={potable ? "green" : "red"} gutterBottom>
          {potable ? "✅ Water is Safe to Drink" : "❌ Water is NOT Safe to Drink"}
        </Typography>

        <Typography variant="h6" className="mt-4">
          Feature Impact (SHAP Values)
        </Typography>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={chartData}
            margin={{ top: 20, right: 30, left: 20, bottom: 70 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="name"
              interval={0}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis />
            <Tooltip />
            <Bar dataKey="value">
              {chartData.map((entry, idx) => (
                <Cell
                  key={idx}
                  fill={entry.value >= 0 ? "#4CAF50" : "#F44336"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        <Typography
          variant="body2"
          color="textSecondary"
          align="center"
          style={{ whiteSpace: "pre-line", marginTop: 8 }}
        >
          **Please note:** SHAP values normalized to –1…1.
          Positive =&gt; supports potability; Negative =&gt; opposes it.
        </Typography>

        <Typography variant="h6" className="mt-6">
          Explanation
        </Typography>
        <Typography variant="body1" style={{ whiteSpace: "pre-line", marginTop: 8 }}>
          {explanation}
        </Typography>

        {/* 🔉 Audio Controls */}
        <Box display="flex" alignItems="center" gap={2} mt={3}>
          <IconButton onClick={speak} title="Play">
            <PlayArrowIcon />
          </IconButton>
          <IconButton onClick={paused ? resume : pause} title={paused ? "Resume" : "Pause"}>
            <PauseIcon />
          </IconButton>
          <IconButton onClick={stop} title="Stop">
            <StopIcon />
          </IconButton>
        </Box>
      </CardContent>
    </Card>
  );
}

ResultsCard.propTypes = {
  potable: PropTypes.bool.isRequired,
  shapValues: PropTypes.arrayOf(PropTypes.number).isRequired,
  explanation: PropTypes.string.isRequired,
  featureNames: PropTypes.arrayOf(PropTypes.string).isRequired
};

export default ResultsCard;
