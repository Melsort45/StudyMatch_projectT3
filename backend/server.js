/**
 * @fileoverview Main Express Server Entry Point for StudyMatch.
 * Connects to MongoDB Atlas, configures middlewares, mounts modular API routes,
 * serves static frontend assets, and registers centralized error handling.
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const testRoutes = require('./routes/testRoutes');
const youtubeRoutes = require('./routes/youtubeRoutes');
const resourceRoutes = require('./routes/resourceRoutes');
const errorHandler = require('./middlewares/errorHandler');

// Connect to MongoDB Atlas
connectDB();

const app = express();

// Core Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Serve the production React application.
const frontendBuildPath = path.join(__dirname, '..', 'frontend', 'dist');
app.use(express.static(frontendBuildPath));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/test', testRoutes);
app.use('/api/youtube', youtubeRoutes);
app.use('/api/resources', resourceRoutes);

// Catch-all route for undefined API endpoints
app.use('/api', (req, res, next) => {
  const err = new Error(`API endpoint not found: ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
});

// Fallback route for frontend navigation
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(frontendBuildPath, 'index.html'));
});

// Centralized Error Handling Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`StudyMatch Server running at http://localhost:${PORT}`));