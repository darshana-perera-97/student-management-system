const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5555;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from React build (when frontend is built)
app.use(express.static(path.join(__dirname, '../frontend/build')));

// API routes (must come before catch-all route)
// Basic route
app.get('/api', (req, res) => {
  res.json({
    message: 'Student Management System API',
    version: '1.0.0',
    status: 'running'
  });
});

// API Routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Students API endpoints
app.get('/api/students', (req, res) => {
  res.json({
    message: 'Get all students',
    students: []
  });
});

app.get('/api/students/:id', (req, res) => {
  const { id } = req.params;
  res.json({
    message: `Get student with ID: ${id}`,
    student: null
  });
});

app.post('/api/students', (req, res) => {
  res.json({
    message: 'Create new student',
    student: req.body
  });
});

app.put('/api/students/:id', (req, res) => {
  const { id } = req.params;
  res.json({
    message: `Update student with ID: ${id}`,
    student: req.body
  });
});

app.delete('/api/students/:id', (req, res) => {
  const { id } = req.params;
  res.json({
    message: `Delete student with ID: ${id}`
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: err.message
  });
});

// Catch-all handler: send back React's index.html file for any non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}/api`);
  console.log(`🏥 Health check at http://localhost:${PORT}/api/health`);
});

module.exports = app;
