const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const path = require('path');
const fs = require('fs');

// Ensure database directory exists
const dbDir = path.join(__dirname);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(__dirname, 'lost_found.db');

// Create database connection
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
        process.exit(1);
    }
    console.log('Connected to SQLite database');
});

// Create tables
const createTables = () => {
    // Teachers table
    const createTeachersTable = `
        CREATE TABLE IF NOT EXISTS teachers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `;

    // Items table
    const createItemsTable = `
        CREATE TABLE IF NOT EXISTS items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            description TEXT NOT NULL,
            found_location TEXT NOT NULL,
            collect_location TEXT NOT NULL,
            image_path TEXT,
            upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
            status TEXT DEFAULT 'current' CHECK(status IN ('current', 'collected', 'archived')),
            collected_date DATETIME,
            collected_by TEXT,
            archived_date DATETIME
        )
    `;

    db.serialize(() => {
        db.run(createTeachersTable, (err) => {
            if (err) {
                console.error('Error creating teachers table:', err.message);
            } else {
                console.log('Teachers table created successfully');
            }
        });

        db.run(createItemsTable, (err) => {
            if (err) {
                console.error('Error creating items table:', err.message);
            } else {
                console.log('Items table created successfully');
            }
        });

        // Create default admin account
        const defaultPassword = 'admin123';
        bcrypt.hash(defaultPassword, 10, (err, hash) => {
            if (err) {
                console.error('Error hashing password:', err.message);
                return;
            }

            const insertAdmin = `
                INSERT OR REPLACE INTO teachers (username, password_hash)
                VALUES (?, ?)
            `;

            db.run(insertAdmin, ['admin', hash], function(err) {
                if (err) {
                    console.error('Error creating admin account:', err.message);
                } else {
                    console.log('Default admin account created (username: admin, password: admin123)');
                }
            });
        });
    });
};

// Initialize database
createTables();

// Close database connection when done
process.on('exit', () => {
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err.message);
        } else {
            console.log('Database connection closed');
        }
    });
});

// Handle process termination
process.on('SIGINT', () => {
    console.log('\nReceived SIGINT. Closing database...');
    process.exit(0);
});

module.exports = { db, dbPath };