const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
        // Generate unique filename with timestamp and random string
        const timestamp = Date.now();
        const randomString = Math.random().toString(36).substring(2, 8);
        const extension = path.extname(file.originalname);
        const filename = `item_${timestamp}_${randomString}${extension}`;
        cb(null, filename);
    }
});

// File filter for images only
const fileFilter = (req, file, cb) => {
    // Check if file is an image
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed!'), false);
    }
};

// Configure multer
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 1024 * 1024, // 1MB limit
        files: 1 // Only one file per upload
    },
    fileFilter: fileFilter
});

// Middleware for single file upload
const uploadSingle = upload.single('image');

// Alternative middleware that parses all form fields (handles case where no file is uploaded)
const uploadAny = upload.any();

// Middleware wrapper to handle both file upload and regular form data
const uploadSingleOptional = (req, res, next) => {
    uploadSingle(req, res, (err) => {
        if (err && err.code === 'LIMIT_UNEXPECTED_FILE') {
            // If there's no file field, that's okay - just continue
            return next();
        }
        if (err) {
            return next(err);
        }
        next();
    });
};

// Error handling middleware for multer
const handleUploadError = (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'File too large. Maximum size is 1MB.' });
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({ error: 'Too many files. Only one file allowed.' });
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).json({ error: 'Unexpected field. Use "image" field name.' });
        }
        return res.status(400).json({ error: 'File upload error: ' + err.message });
    }
    
    if (err && err.message === 'Only image files are allowed!') {
        return res.status(400).json({ error: 'Only image files (jpg, png, gif, etc.) are allowed.' });
    }
    
    if (err) {
        return res.status(500).json({ error: 'Upload failed: ' + err.message });
    }
    
    next();
};

// Validate uploaded file
const validateUpload = (req, res, next) => {
    // Check if using uploadAny (req.files) or uploadSingle (req.file)
    const imageFile = req.file || (req.files && req.files.find(file => file.fieldname === 'image'));
    
    if (!imageFile) {
        // File is optional, so continue if no file uploaded
        return next();
    }
    
    // Additional validation can be added here
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(imageFile.mimetype)) {
        // Delete the uploaded file if it's not valid
        fs.unlink(imageFile.path, (unlinkErr) => {
            if (unlinkErr) console.error('Error deleting invalid file:', unlinkErr);
        });
        return res.status(400).json({ error: 'Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.' });
    }
    
    next();
};

// Helper function to delete file
const deleteFile = (filePath) => {
    return new Promise((resolve, reject) => {
        fs.unlink(filePath, (err) => {
            if (err) {
                console.error('Error deleting file:', err);
                reject(err);
            } else {
                resolve();
            }
        });
    });
};

module.exports = {
    uploadSingle,
    uploadAny,
    handleUploadError,
    validateUpload,
    deleteFile
};