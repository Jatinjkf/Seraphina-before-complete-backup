const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const config = require('../discord-bot/config');

// Initialize Express app
const app = express();

// Middleware
app.use(cors({
    origin: '*', // Allow all origins for Vercel deployment
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
});

// Connect to MongoDB
mongoose.connect(config.mongodb.uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
    .then(() => {
        console.log('✓ API connected to MongoDB');
    })
    .catch(err => {
        console.error('✗ MongoDB connection error:', err);
        process.exit(1);
    });

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/reminders', require('./routes/reminders'));
app.use('/api/archives', require('./routes/archives'));
app.use('/api/preferences', require('./routes/preferences'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/stats', require('./routes/stats'));

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('API Error:', err);
    res.status(500).json({
        error: 'Internal server error',
        message: err.message,
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        error: 'Not found',
        path: req.path,
    });
});

// Start server
const PORT = config.api.port;
app.listen(PORT, () => {
    console.log(`✓ API server running on port ${PORT}`);
    console.log(`  http://localhost:${PORT}/api/health`);
});

module.exports = app;
