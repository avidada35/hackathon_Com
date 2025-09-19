const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../database/lost_found.db');

// Create database connection
const getDatabase = () => {
    return new sqlite3.Database(dbPath, (err) => {
        if (err) {
            console.error('Error connecting to database:', err.message);
        }
    });
};

// Promisify database operations
const dbRun = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        const db = getDatabase();
        db.run(sql, params, function(err) {
            if (err) {
                reject(err);
            } else {
                resolve({ id: this.lastID, changes: this.changes });
            }
            db.close();
        });
    });
};

const dbGet = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        const db = getDatabase();
        db.get(sql, params, (err, row) => {
            if (err) {
                reject(err);
            } else {
                resolve(row);
            }
            db.close();
        });
    });
};

const dbAll = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        const db = getDatabase();
        db.all(sql, params, (err, rows) => {
            if (err) {
                reject(err);
            } else {
                resolve(rows);
            }
            db.close();
        });
    });
};

// Auto-archive items older than 30 days
const autoArchiveItems = async () => {
    try {
        const sql = `
            UPDATE items 
            SET status = 'archived', archived_date = CURRENT_TIMESTAMP 
            WHERE status = 'current' 
            AND date(upload_date) <= date('now', '-30 days')
        `;
        const result = await dbRun(sql);
        if (result.changes > 0) {
            console.log(`Auto-archived ${result.changes} items older than 30 days`);
        }
        return result.changes;
    } catch (error) {
        console.error('Error auto-archiving items:', error.message);
        return 0;
    }
};

// Get current items (not collected or archived)
const getCurrentItems = async (dateFilter = null) => {
    try {
        // First run auto-archive
        await autoArchiveItems();
        
        let sql = `
            SELECT id, description, found_location, collect_location, 
                   image_path, upload_date, status
            FROM items 
            WHERE status = 'current'
        `;
        
        let params = [];
        
        if (dateFilter) {
            sql += ` AND date(upload_date) >= date(?)`;
            params.push(dateFilter);
        }
        
        sql += ` ORDER BY upload_date DESC`;
        
        return await dbAll(sql, params);
    } catch (error) {
        console.error('Error getting current items:', error.message);
        throw error;
    }
};

// Get collected/archived items for history
const getHistoryItems = async () => {
    try {
        const sql = `
            SELECT id, description, found_location, collect_location, 
                   image_path, upload_date, status, collected_date, 
                   collected_by, archived_date
            FROM items 
            WHERE status IN ('collected', 'archived')
            ORDER BY COALESCE(collected_date, archived_date) DESC
        `;
        
        return await dbAll(sql);
    } catch (error) {
        console.error('Error getting history items:', error.message);
        throw error;
    }
};

// Get monthly statistics
const getMonthlyStats = async () => {
    try {
        const sql = `
            SELECT 
                strftime('%Y-%m', upload_date) as month,
                COUNT(*) as count
            FROM items 
            WHERE upload_date >= date('now', '-12 months')
            GROUP BY strftime('%Y-%m', upload_date)
            ORDER BY month
        `;
        
        return await dbAll(sql);
    } catch (error) {
        console.error('Error getting monthly stats:', error.message);
        throw error;
    }
};

// Add new item
const addItem = async (description, foundLocation, collectLocation, imagePath) => {
    try {
        const sql = `
            INSERT INTO items (description, found_location, collect_location, image_path)
            VALUES (?, ?, ?, ?)
        `;
        return await dbRun(sql, [description, foundLocation, collectLocation, imagePath]);
    } catch (error) {
        console.error('Error adding item:', error.message);
        throw error;
    }
};

// Mark item as collected
const collectItem = async (itemId, collectedBy) => {
    try {
        const sql = `
            UPDATE items 
            SET status = 'collected', 
                collected_date = CURRENT_TIMESTAMP, 
                collected_by = ?
            WHERE id = ? AND status = 'current'
        `;
        return await dbRun(sql, [collectedBy, itemId]);
    } catch (error) {
        console.error('Error collecting item:', error.message);
        throw error;
    }
};

// Get item by ID
const getItemById = async (itemId) => {
    try {
        const sql = `
            SELECT * FROM items WHERE id = ?
        `;
        return await dbGet(sql, [itemId]);
    } catch (error) {
        console.error('Error getting item by ID:', error.message);
        throw error;
    }
};

// Verify teacher credentials
const verifyTeacher = async (username) => {
    try {
        const sql = `
            SELECT id, username, password_hash FROM teachers WHERE username = ?
        `;
        return await dbGet(sql, [username]);
    } catch (error) {
        console.error('Error verifying teacher:', error.message);
        throw error;
    }
};

module.exports = {
    getDatabase,
    dbRun,
    dbGet,
    dbAll,
    autoArchiveItems,
    getCurrentItems,
    getHistoryItems,
    getMonthlyStats,
    addItem,
    collectItem,
    getItemById,
    verifyTeacher
};