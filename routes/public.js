const express = require('express');
const router = express.Router();

// Import database utilities
const { getCurrentItems, getHistoryItems, getMonthlyStats } = require('../utils/database');

// Get current lost items with optional date filtering
router.get('/items', async (req, res) => {
    try {
        const { date_from } = req.query;
        
        // Validate date format if provided
        let dateFilter = null;
        if (date_from) {
            const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
            if (!dateRegex.test(date_from)) {
                return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD' });
            }
            dateFilter = date_from;
        }

        const items = await getCurrentItems(dateFilter);
        res.json({ items });

    } catch (error) {
        console.error('Error getting current items:', error);
        res.status(500).json({ error: 'Failed to get items' });
    }
});

// Get collected/archived items for history page
router.get('/items/history', async (req, res) => {
    try {
        const items = await getHistoryItems();
        res.json({ items });
    } catch (error) {
        console.error('Error getting history items:', error);
        res.status(500).json({ error: 'Failed to get history items' });
    }
});

// Get monthly statistics for charts
router.get('/stats/monthly', async (req, res) => {
    try {
        const stats = await getMonthlyStats();
        
        // Format data for Chart.js
        const formattedStats = stats.map(stat => ({
            month: stat.month,
            count: stat.count,
            // Convert month to readable format (e.g., "2025-09" to "Sep 2025")
            label: new Date(stat.month + '-01').toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'short' 
            })
        }));

        res.json({ stats: formattedStats });
    } catch (error) {
        console.error('Error getting monthly stats:', error);
        res.status(500).json({ error: 'Failed to get statistics' });
    }
});

// Health check endpoint
router.get('/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        timestamp: new Date().toISOString(),
        message: 'Lost & Found Portal API is running'
    });
});

// Get item count summary
router.get('/summary', async (req, res) => {
    try {
        const currentItems = await getCurrentItems();
        const historyItems = await getHistoryItems();
        
        const summary = {
            current: currentItems.length,
            collected: historyItems.filter(item => item.status === 'collected').length,
            archived: historyItems.filter(item => item.status === 'archived').length,
            total: currentItems.length + historyItems.length
        };

        res.json({ summary });
    } catch (error) {
        console.error('Error getting summary:', error);
        res.status(500).json({ error: 'Failed to get summary' });
    }
});

module.exports = router;