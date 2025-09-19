const express = require('express');
const bcrypt = require('bcrypt');
const path = require('path');
const router = express.Router();

// Import middleware and utilities
const { requireAuth, loginUser, logoutUser, getCurrentUser } = require('../middleware/auth');
const { uploadSingle, uploadAny, handleUploadError, validateUpload } = require('../middleware/upload');
const { verifyTeacher, addItem, getCurrentItems, collectItem } = require('../utils/database');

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

// Add new lost item
router.post('/items', requireAuth, uploadAny, handleUploadError, validateUpload, async (req, res) => {
    try {
        console.log('=== DEBUG: Add Item Request ===');
        console.log('req.body:', req.body);
        console.log('req.files:', req.files);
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

        // Get image path if file was uploaded (with uploadAny, files are in req.files array)
        const imageFile = req.files && req.files.find(file => file.fieldname === 'image');
        const imagePath = imageFile ? `/uploads/${imageFile.filename}` : null;

        // Add item to database
        const result = await addItem(description, found_location, collect_location, imagePath);
        
        res.json({ 
            success: true, 
            message: 'Item added successfully',
            itemId: result.id,
            imagePath: imagePath
        });

    } catch (error) {
        console.error('Error adding item:', error);
        res.status(500).json({ error: 'Failed to add item' });
    }
});

// Get current items for admin dashboard
router.get('/items', requireAuth, async (req, res) => {
    try {
        const items = await getCurrentItems();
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

        const result = await collectItem(itemId, user.username);
        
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

module.exports = router;