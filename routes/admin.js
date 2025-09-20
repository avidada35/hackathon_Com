const express = require('express');
const bcrypt = require('bcrypt');
const path = require('path');
const router = express.Router();

// Import middleware and utilities
const { requireAuth, loginUser, logoutUser, getCurrentUser } = require('../middleware/auth');
const { uploadSingleOptional, uploadToImgBB, handleUploadError } = require('../middleware/upload');
const { verifyTeacher, addItem, getActiveItems, markItemCollected } = require('../utils/database');

// Admin login endpoint
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }

        // Verify teacher credentials
        const teacher = await verifyTeacher(username);
        if (!teacher) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }

        // Check password
        const passwordMatch = await bcrypt.compare(password, teacher.password_hash);
        if (!passwordMatch) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }

        // Login successful - create session
        loginUser(req, teacher.id, teacher.username);
        
        res.json({ 
            success: true, 
            message: 'Login successful',
            redirect: '/admin/dashboard.html'
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Admin logout endpoint
router.post('/logout', requireAuth, (req, res) => {
    logoutUser(req);
    res.json({ success: true, message: 'Logged out successfully' });
});

// Get current user info
router.get('/user', requireAuth, (req, res) => {
    const user = getCurrentUser(req);
    res.json({ user });
});

// Debug authentication status
router.get('/auth-status', (req, res) => {
    res.json({ 
        authenticated: !!(req.session && req.session.authenticated),
        userId: req.session?.userId,
        username: req.session?.username,
        sessionId: req.sessionID
    });
});

// Check authentication for dashboard
router.get('/check-auth', (req, res) => {
    res.json({ 
        authenticated: !!(req.session && req.session.authenticated),
        user: getCurrentUser(req)
    });
});

// Simple ping endpoint for testing
router.get('/ping', (req, res) => {
    res.json({ message: 'Admin routes working', timestamp: new Date().toISOString() });
});

// Test form data endpoint (for debugging)
router.post('/test-form', (req, res) => {
    console.log('=== TEST FORM ENDPOINT ===');
    console.log('req.body:', req.body);
    console.log('req.files:', req.files);
    console.log('req.file:', req.file);
    console.log('Content-Type:', req.headers['content-type']);
    res.json({ 
        success: true, 
        receivedBody: req.body,
        receivedFiles: req.files,
        receivedFile: req.file 
    });
});

// Add new lost item
router.post('/items', requireAuth, uploadSingleOptional, uploadToImgBB, async (req, res) => {
    try {
        console.log('=== DEBUG: Add Item Request (ImgBB) ===');
        console.log('req.body:', req.body);
        console.log('req.imageUrl:', req.imageUrl);
        console.log('req.imgbbData:', req.imgbbData);
        console.log('Content-Type:', req.headers['content-type']);
        
        const { description, found_location, collect_location } = req.body;
        
        console.log('Extracted values:');
        console.log('- description:', description);
        console.log('- found_location:', found_location);
        console.log('- collect_location:', collect_location);
        
        // Validate required fields
        if (!description || !found_location || !collect_location) {
            console.log('Validation failed - missing required fields');
            return res.status(400).json({ 
                error: 'Description, found location, and collection location are required' 
            });
        }

        // Get image URL from ImgBB upload (if any)
        const imageUrl = req.imageUrl || null;
        const imageData = req.imgbbData || null;

        // Get teacher ID from session
        const teacherId = req.session.userId || 1; // Default to 1 if no session

        console.log('Adding item with imageUrl:', imageUrl);

        // Add item to database (pass imageUrl instead of imagePath)
        const result = await addItem(description, found_location, collect_location, imageUrl, teacherId);
        
        res.json({ 
            success: true, 
            message: 'Item added successfully',
            itemId: result.id,
            imageUrl: imageUrl,
            imageData: imageData
        });

    } catch (error) {
        console.error('Error adding item:', error);
        res.status(500).json({ error: 'Failed to add item' });
    }
});

// Get current items for admin dashboard
router.get('/items', requireAuth, async (req, res) => {
    try {
        const items = await getActiveItems();
        res.json({ items });
    } catch (error) {
        console.error('Error getting items:', error);
        res.status(500).json({ error: 'Failed to get items' });
    }
});

// Mark item as collected
router.post('/items/:id/collect', requireAuth, async (req, res) => {
    try {
        const itemId = parseInt(req.params.id);
        const user = getCurrentUser(req);
        
        if (!itemId || isNaN(itemId)) {
            return res.status(400).json({ error: 'Invalid item ID' });
        }

        const result = await markItemCollected(itemId, user.username);
        
        if (result.changes === 0) {
            return res.status(404).json({ error: 'Item not found or already collected' });
        }

        res.json({ 
            success: true, 
            message: 'Item marked as collected successfully' 
        });

    } catch (error) {
        console.error('Error collecting item:', error);
        res.status(500).json({ error: 'Failed to collect item' });
    }
});

// Check authentication status
router.get('/check-auth', (req, res) => {
    const isAuthenticated = !!(req.session && req.session.authenticated && req.session.userId);
    res.json({ authenticated: isAuthenticated });
});

// Image management endpoints
router.get('/images/stats', requireAuth, (req, res) => {
    try {
        const ImageStorageManager = require('../utils/imageStorage');
        const imageManager = new ImageStorageManager();
        const stats = imageManager.getImageStats();
        res.json(stats);
    } catch (error) {
        console.error('Error getting image stats:', error);
        res.status(500).json({ error: 'Failed to get image stats' });
    }
});

router.post('/images/cleanup', requireAuth, async (req, res) => {
    try {
        const ImageStorageManager = require('../utils/imageStorage');
        const { getAllImagePaths } = require('../utils/database');
        
        const imageManager = new ImageStorageManager();
        const activeImagePaths = await getAllImagePaths();
        const result = await imageManager.cleanupOrphanedImages(activeImagePaths);
        
        res.json({ 
            success: true, 
            message: `Cleaned up ${result.cleaned} orphaned images`,
            ...result
        });
    } catch (error) {
        console.error('Error cleaning up images:', error);
        res.status(500).json({ error: 'Failed to cleanup images' });
    }
});

module.exports = router;