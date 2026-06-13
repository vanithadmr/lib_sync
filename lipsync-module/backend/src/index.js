const express = require('express');
const cors = require('cors');
require('dotenv').config();

const twinsRoutes = require('./routes/twins.routes');
const lipsyncRoutes = require('./routes/lipsync.routes');

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Lip Sync API is running' });
});

// Routes
app.use('/api', twinsRoutes);
app.use('/api', lipsyncRoutes);

// Fallback 404
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Lip Sync API running on http://localhost:${PORT}`);
});
