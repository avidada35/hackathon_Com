const express = require('express');
const session = require('express-session');
const path = require('path');
const fs = require('fs');

// Import routes
const adminRoutes = require('./routes/admin');
const publicRoutes = require('./routes/public');

const app = express();
const PORT = process.env.PORT || 3000;

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Initialize image storage manager
const ImageStorageManager = require('./utils/imageStorage');
const imageManager = new ImageStorageManager();
imageManager.createPlaceholderImage();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
    secret: 'hackathon-lost-found-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Set to true in production with HTTPS
        maxAge: 1000 * 60 * 60 * 24 // 24 hours
    }
}));

// Serve static files
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// Fallback for missing images - serve placeholder
app.get('/uploads/*', (req, res) => {
    // If image doesn't exist, serve placeholder
    res.redirect('/images/placeholder.svg');
});

// Routes
app.use('/admin', adminRoutes);
app.use('/', publicRoutes);

// Default route
app.get('/', (req, res) => {
    res.redirect('/student/index.html');
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ error: 'Page not found' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Lost & Found Portal server running on http://localhost:${PORT}`);
    console.log(`Admin login: http://localhost:${PORT}/admin/login.html`);
    console.log(`Student view: http://localhost:${PORT}/student/index.html`);
});

module.exports = app;