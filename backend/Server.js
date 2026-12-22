// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const courseRoutes = require('./routes/Courses.js');
const articleRoutes=require('./routes/Article.js')

const authRoutes = require("./routes/auth");

 
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
 
// Routes
app.use('/api/courses', courseRoutes);
app.use('/api', articleRoutes);

app.use("/api/auth", authRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'EduLearn Backend API (no auth version)' });
});

// Connect to MongoDB
const connectDB = require('./config/db');
connectDB();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  
});