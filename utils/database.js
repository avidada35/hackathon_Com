const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../database/lost_found.db');

// Create database connection
const getDB = () => {
    return new sqlite3.Database(dbPath, (err) => {
        if (err) {
            console.error('Error connecting to database:', err.message);
        }
    });
};

// Legacy function name for backward compatibility
const getDatabase = () => {
    return getDB();
};

// Promisify database operations
const dbRun = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        const db = getDB();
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
        const db = getDB();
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
        const db = getDB();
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
const autoArchiveOldItems = async () => {
    try {
        const sql = `
            UPDATE lost_items 
            SET status = 'archived', archived_date = CURRENT_TIMESTAMP 
            WHERE status = 'active' 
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

// Get active items (not collected or archived)
const getActiveItems = async (dateFilter = null) => {
    try {
        // First run auto-archive
        await autoArchiveOldItems();
        
        let sql = `
            SELECT li.id, li.description, li.found_location, li.collect_location, 
                   li.image_path, li.upload_date, li.status, li.teacher_id,
                   t.full_name as teacher_name, t.username as teacher_username
            FROM lost_items li
            LEFT JOIN teachers t ON li.teacher_id = t.id
            WHERE li.status = 'active'
        `;
        
        let params = [];
        
        if (dateFilter) {
            sql += ` AND date(li.upload_date) >= date(?)`;
            params.push(dateFilter);
        }
        
        sql += ` ORDER BY li.upload_date DESC`;
        
        return await dbAll(sql, params);
    } catch (error) {
        console.error('Error getting active items:', error.message);
        throw error;
    }
};

// Get collected/archived items for history
const getHistoryItems = async () => {
    try {
        const sql = `
            SELECT li.id, li.description, li.found_location, li.collect_location, 
                   li.image_path, li.upload_date, li.status, li.collected_date, 
                   li.archived_date, li.teacher_id,
                   t.full_name as teacher_name, t.username as teacher_username
            FROM lost_items li
            LEFT JOIN teachers t ON li.teacher_id = t.id
            WHERE li.status IN ('collected', 'archived')
            ORDER BY COALESCE(li.collected_date, li.archived_date) DESC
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
            FROM lost_items 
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
const addItem = async (description, found_location, collection_location, image_path, teacher_id = 1) => {
    try {
        const sql = `
            INSERT INTO lost_items (description, found_location, collect_location, image_path, teacher_id)
            VALUES (?, ?, ?, ?, ?)
        `;
        return await dbRun(sql, [description, found_location, collection_location, image_path, teacher_id]);
    } catch (error) {
        console.error('Error adding item:', error.message);
        throw error;
    }
};

// Mark item as collected
const markItemCollected = async (itemId, collected_by) => {
    try {
        const sql = `
            UPDATE lost_items 
            SET status = 'collected', 
                collected_date = CURRENT_TIMESTAMP
            WHERE id = ? AND status = 'active'
        `;
        return await dbRun(sql, [itemId]);
    } catch (error) {
        console.error('Error marking item as collected:', error.message);
        throw error;
    }
};

// Get item by ID
const getItemById = async (itemId) => {
    try {
        const sql = `
            SELECT li.*, t.full_name as teacher_name, t.username as teacher_username
            FROM lost_items li
            LEFT JOIN teachers t ON li.teacher_id = t.id
            WHERE li.id = ?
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

// Get all image paths for cleanup purposes
const getAllImagePaths = async () => {
    try {
        const sql = `
            SELECT DISTINCT image_path FROM lost_items 
            WHERE image_path IS NOT NULL AND image_path != ''
        `;
        const rows = await dbAll(sql);
        return rows.map(row => row.image_path);
    } catch (error) {
        console.error('Error getting image paths:', error.message);
        throw error;
    }
};

module.exports = {
    getDB,
    getDatabase,
    dbRun,
    dbGet,
    dbAll,
    autoArchiveOldItems,
    getActiveItems,
    getHistoryItems,
    getMonthlyStats,
    addItem,
    markItemCollected,
    getItemById,
    verifyTeacher,
    getAllImagePaths
};