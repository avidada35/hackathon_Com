# Lost & Found Portal - Enhanced Database & Image Storage System

## Overview
Successfully implemented a comprehensive image storage facility and MySQL-style database structure for the Lost & Found Portal.

## Database Structure (SQLite with MySQL-style design)

### Teachers Table
```sql
CREATE TABLE teachers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT,
    email TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Lost Items Table  
```sql
CREATE TABLE lost_items (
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
);
```

### Performance Indexes
- `idx_lost_items_status` - For filtering by status
- `idx_lost_items_upload_date` - For date-based queries  
- `idx_lost_items_teacher` - For teacher relationships
- `idx_teachers_username` - For login lookups

## Image Storage System

### Storage Location
- **Directory**: `/uploads/`
- **Static serving**: `http://localhost:3000/uploads/filename.ext`
- **Auto-created**: Server automatically creates uploads directory

### Image Management Features
1. **Upload Validation**
   - File size limit: 1MB
   - Allowed formats: JPG, PNG, GIF, WebP, SVG
   - Optional image uploads

2. **Filename Generation**
   - Format: `item_timestamp_randomstring.ext`
   - Example: `item_1726733567_a3b8c2.jpg`

3. **Image Storage Manager** (`utils/imageStorage.js`)
   - Get storage statistics
   - Clean orphaned images
   - Create placeholder images
   - Validate image files

4. **Admin Image Management**
   - View storage stats in dashboard
   - Clean up orphaned images  
   - Track image count and total size

## Sample Data

### Default Admin Accounts
1. **Primary Admin**
   - Username: `admin`
   - Password: `admin123` 
   - Full Name: `Admin User`
   - Email: `admin@college.edu`

2. **Teacher Admin**
   - Username: `admin_teacher`
   - Password: `password123`
   - Full Name: `Dr. Smith`
   - Email: `smith@college.edu`

### Sample Lost Items
1. **Blue backpack with books**
   - Found: Library entrance
   - Collect: Admin office room 101
   - Status: Active
   - Image: `/uploads/backpack.jpg`

2. **Red water bottle**
   - Found: Cafeteria
   - Collect: Security desk  
   - Status: Collected
   - Image: `/uploads/bottle.jpg`

3. **Black smartphone with cracked screen**
   - Found: Parking lot near gate 2
   - Collect: Student Services Office
   - Status: Active
   - Image: None (placeholder used)

## API Endpoints

### Admin Image Management
- `GET /admin/images/stats` - Get image statistics
- `POST /admin/images/cleanup` - Clean orphaned images

### Core Functionality
- `POST /admin/items` - Add new lost item (with optional image)
- `GET /items` - Get active items for students
- `GET /items/history` - Get collected/archived items
- `POST /admin/items/:id/collect` - Mark item as collected

## Enhanced Features

### Image Display System
- **Fallback support**: Automatic placeholder for missing images
- **Responsive design**: Images scale properly on all devices
- **Error handling**: `onerror` attributes for broken image URLs
- **Preview functionality**: Real-time image preview in admin form

### Database Relationships
- **Foreign keys**: Proper teacher-item relationships
- **Cascading deletes**: Remove items when teacher is deleted
- **Enhanced queries**: Join teacher information with items
- **Data integrity**: Status constraints and validation

### Auto-Archive System
- **30-day rule**: Items automatically archived after 30 days
- **Background process**: Runs automatically when viewing items
- **Status tracking**: Proper date stamps for all state changes

## File Structure

```
/database/
  ├── init.js - Database initialization with sample data
  └── lost_found.db - SQLite database file

/utils/
  ├── database.js - Enhanced database utilities with joins
  └── imageStorage.js - Image management utilities

/middleware/
  └── upload.js - Multer configuration with validation

/uploads/
  ├── placeholder.svg - Default image for items without photos
  └── [uploaded images] - User uploaded item photos

/routes/
  ├── admin.js - Admin endpoints with image management
  └── public.js - Public/student endpoints

/public/
  ├── admin/dashboard.html - Enhanced with image stats
  ├── student/index.html - Image display with fallbacks  
  └── js/common.js - Image utilities and validation
```

## Key Improvements

1. **MySQL-Style Structure**: Proper relationships and foreign keys
2. **Enhanced Security**: Parameterized queries and input validation
3. **Image Management**: Complete upload, storage, and cleanup system
4. **Data Integrity**: Foreign key constraints and status validation
5. **Performance**: Proper indexing for fast queries
6. **User Experience**: Image previews and responsive design

## Usage Instructions

1. **Initialize Database**: `npm run init-db`
2. **Start Server**: `node server.js`
3. **Admin Access**: Login at `/admin/login.html`
4. **Student Access**: Browse items at `/student/index.html`

## Testing

The system has been tested with:
- ✅ Database creation and sample data insertion
- ✅ Image upload and storage
- ✅ Admin dashboard functionality  
- ✅ Student portal display
- ✅ Image management and cleanup
- ✅ Foreign key relationships
- ✅ Auto-archive functionality

All core functionality is working properly with the enhanced MySQL-style database structure and comprehensive image storage system.