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
    // Drop existing tables to recreate with correct schema
    const dropItemsTable = `DROP TABLE IF EXISTS items`;
    const dropLostItemsTable = `DROP TABLE IF EXISTS lost_items`;
    const dropTeachersTable = `DROP TABLE IF EXISTS teachers`;
    
    // Teachers table (enhanced version matching MySQL structure)
    const createTeachersTable = `
        CREATE TABLE IF NOT EXISTS teachers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            full_name TEXT,
            email TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `;

    // Lost Items table (following MySQL naming and structure)
    const createLostItemsTable = `
        CREATE TABLE IF NOT EXISTS lost_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            description TEXT NOT NULL,
            found_location TEXT NOT NULL,
            collect_location TEXT NOT NULL,
            image_path TEXT,
            upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
            teacher_id INTEGER NOT NULL,
            status TEXT DEFAULT 'active' CHECK(status IN ('active', 'collected', 'archived')),
            collected_date DATETIME,
            archived_date DATETIME,
            FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE
        )
    `;

    // Create indexes for better performance
    const createIndexes = `
        CREATE INDEX IF NOT EXISTS idx_lost_items_status ON lost_items(status);
        CREATE INDEX IF NOT EXISTS idx_lost_items_upload_date ON lost_items(upload_date);
        CREATE INDEX IF NOT EXISTS idx_lost_items_teacher ON lost_items(teacher_id);
        CREATE INDEX IF NOT EXISTS idx_teachers_username ON teachers(username);
    `;

    db.serialize(() => {
        // Drop existing tables first
        db.run(dropItemsTable, (err) => {
            if (err) {
                console.error('Error dropping old items table:', err.message);
            } else {
                console.log('Old items table dropped successfully');
            }
        });

        db.run(dropLostItemsTable, (err) => {
            if (err) {
                console.error('Error dropping lost_items table:', err.message);
            } else {
                console.log('Lost items table dropped successfully');
            }
        });

        db.run(dropTeachersTable, (err) => {
            if (err) {
                console.error('Error dropping teachers table:', err.message);
            } else {
                console.log('Teachers table dropped successfully');
            }
        });

        db.run(createTeachersTable, (err) => {
            if (err) {
                console.error('Error creating teachers table:', err.message);
            } else {
                console.log('Teachers table created successfully');
            }
        });

        db.run(createLostItemsTable, (err) => {
            if (err) {
                console.error('Error creating lost_items table:', err.message);
            } else {
                console.log('Lost items table created successfully');
            }
        });

        // Create indexes
        db.exec(createIndexes, (err) => {
            if (err) {
                console.error('Error creating indexes:', err.message);
            } else {
                console.log('Database indexes created successfully');
            }
        });

        // Create default admin accounts with enhanced fields
        const accounts = [
            {
                username: 'admin',
                password: 'admin123',
                full_name: 'Admin User',
                email: 'admin@college.edu'
            },
            {
                username: 'admin_teacher',
                password: 'password123',
                full_name: 'Dr. Smith',
                email: 'smith@college.edu'
            }
        ];

        accounts.forEach((account, index) => {
            bcrypt.hash(account.password, 10, (err, hash) => {
                if (err) {
                    console.error(`Error hashing password for ${account.username}:`, err.message);
                    return;
                }

                const insertTeacher = `
                    INSERT OR REPLACE INTO teachers (username, password_hash, full_name, email)
                    VALUES (?, ?, ?, ?)
                `;

                db.run(insertTeacher, [account.username, hash, account.full_name, account.email], function(err) {
                    if (err) {
                        console.error(`Error creating ${account.username} account:`, err.message);
                    } else {
                        console.log(`${account.full_name} account created (username: ${account.username}, password: ${account.password})`);
                        
                        // Add sample lost items for the first teacher
                        if (index === 0) {
                            addSampleLostItems(this.lastID);
                        }
                    }
                });
            });
        });
    });

    // Function to add sample lost items
    function addSampleLostItems(teacherId) {
        const sampleItems = [
            {
                description: 'Blue backpack with books',
                found_location: 'Library entrance',
                collect_location: 'Admin office room 101',
                image_path: '/public/images/image01.svg',
                status: 'active'
            },
            {
                description: 'Red water bottle',
                found_location: 'Cafeteria',
                collect_location: 'Security desk',
                image_path: '/public/images/75d83f2ccf99cba241e17a59e1903fe1.jpg',
                status: 'collected',
                collected_date: '2025-09-15 10:00:00'
            },
            {
                description: 'Black smartphone with cracked screen',
                found_location: 'Parking lot near gate 2',
                collect_location: 'Student Services Office',
                image_path: '/public/images/image02.jpg',
                status: 'active'
            },
            {
                description: 'Green laptop bag with charger',
                found_location: 'Computer lab 203',
                collect_location: 'IT Support desk',
                image_path: '/public/images/placeholder.svg',
                status: 'active'
            },
            {
                description: 'Silver wristwatch with black strap',
                found_location: 'Sports complex locker room',
                collect_location: 'Security office main building',
                image_path: '/public/images/image01.svg',
                status: 'active'
            },
            {
                description: 'Gold luxury watch with day-date display',
                found_location: 'Business building conference room',
                collect_location: 'Dean\'s office reception',
                image_path: '/public/images/75d83f2ccf99cba241e17a59e1903fe1.jpg',
                status: 'active'
            },
            {
                description: 'iPhone with black MagSafe case',
                found_location: 'Student lounge study area',
                collect_location: 'Lost & Found counter main lobby',
                image_path: '/public/images/image02.jpg',
                status: 'active'
            }
        ];

        sampleItems.forEach(item => {
            const insertItem = `
                INSERT INTO lost_items (description, found_location, collect_location, image_path, teacher_id, status, collected_date)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `;

            db.run(insertItem, [
                item.description,
                item.found_location,
                item.collect_location,
                item.image_path,
                teacherId,
                item.status,
                item.collected_date || null
            ], function(err) {
                if (err) {
                    console.error('Error adding sample item:', err.message);
                } else {
                    console.log(`Sample item added: ${item.description}`);
                }
            });
        });
    }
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