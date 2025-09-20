const multer = require('multer');
const imgbbService = require('../utils/imgbbService');

// Configure multer to store files in memory for ImgBB upload
const storage = multer.memoryStorage();

// File filter for images only
const fileFilter = (req, file, cb) => {
    // Check if file is an image and valid for ImgBB
    if (imgbbService.isValidImage(file)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only images (JPG, PNG, GIF, WebP, SVG) up to 32MB are allowed.'), false);
    }
};

// Configure multer
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 32 * 1024 * 1024, // 32MB limit (ImgBB maximum)
        files: 1 // Only one file per upload
    }
    // Temporarily disable fileFilter to debug
    // fileFilter: fileFilter
});

// Middleware for single file upload (specific field name)
const uploadSingle = upload.single('image');

// Alternative middleware for any files + all text fields
const uploadFields = upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'photo', maxCount: 1 }
]);

// Alternative middleware that parses all form fields (handles case where no file is uploaded)
const uploadAny = upload.any();

// Middleware wrapper to handle both file upload and regular form data
const uploadSingleOptional = (req, res, next) => {
    console.log('=== uploadSingleOptional middleware ===');
    console.log('Before upload - req.body:', req.body);
    console.log('Content-Type:', req.headers['content-type']);
    
    // Use uploadAny to handle all multipart form data including text fields
    uploadAny(req, res, (err) => {
        console.log('After upload - req.body:', req.body);
        console.log('After upload - req.files:', req.files);
        console.log('Upload error:', err);
        
        if (err && err.code === 'LIMIT_UNEXPECTED_FILE') {
            // If there's no file field, that's okay - just continue
            console.log('No file field, continuing...');
            return next();
        }
        if (err) {
            console.log('Upload error occurred:', err);
            return next(err);
        }
        
        // If files were uploaded, find the image file and set req.file for compatibility
        if (req.files && Array.isArray(req.files) && req.files.length > 0) {
            const imageFile = req.files.find(file => 
                file.fieldname === 'image' || file.fieldname === 'photo'
            );
            if (imageFile) {
                req.file = imageFile;
                console.log('Found image file:', imageFile.originalname);
            }
        }
        
        console.log('uploadSingleOptional middleware completed successfully');
        next();
    });
};

// Middleware to handle ImgBB upload after multer processes the file
const uploadToImgBB = async (req, res, next) => {
    try {
        // Handle different multer middleware formats
        let imageFile = null;
        
        if (req.file) {
            // Single file upload
            imageFile = req.file;
        } else if (req.files) {
            // Fields upload - check for image or photo fields
            if (req.files.image && req.files.image.length > 0) {
                imageFile = req.files.image[0];
            } else if (req.files.photo && req.files.photo.length > 0) {
                imageFile = req.files.photo[0];
            } else if (Array.isArray(req.files)) {
                // Array format from uploadAny
                imageFile = req.files.find(file => file.fieldname === 'image' || file.fieldname === 'photo');
            }
        }
        
        if (!imageFile) {
            // File is optional, so continue if no file uploaded
            return next();
        }
        
        // Upload to ImgBB
        const imageName = imgbbService.generateImageName(imageFile.originalname);
        const uploadResult = await imgbbService.uploadImage(imageFile.buffer, imageName);
        
        if (uploadResult.success) {
            // Add ImgBB data to request object
            req.imgbbData = uploadResult.data;
            req.imageUrl = uploadResult.data.url;
            req.imagePath = uploadResult.data.url; // For compatibility with existing code
            console.log('Image uploaded to ImgBB:', uploadResult.data.url);
        } else {
            console.error('ImgBB upload failed:', uploadResult.error);
            return res.status(500).json({ error: 'Image upload failed: ' + uploadResult.error });
        }
        
        next();
    } catch (error) {
        console.error('ImgBB upload middleware error:', error);
        return res.status(500).json({ error: 'Image upload failed: ' + error.message });
    }
};

// Error handling middleware for multer
const handleUploadError = (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'File too large. Maximum size is 32MB.' });
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({ error: 'Too many files. Only one file allowed.' });
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).json({ error: 'Unexpected field. Use "image" field name.' });
        }
        return res.status(400).json({ error: 'File upload error: ' + err.message });
    }
    
    if (err && err.message.includes('Invalid file type')) {
        return res.status(400).json({ error: err.message });
    }
    
    if (err) {
        return res.status(500).json({ error: 'Upload failed: ' + err.message });
    }
    
    next();
};

// Combined middleware for complete upload process
const processImageUpload = (req, res, next) => {
    uploadAny(req, res, (err) => {
        if (err && err.code === 'LIMIT_UNEXPECTED_FILE') {
            // If there's no file field, that's okay - just continue
            console.log('No file uploaded, continuing with text fields only');
            return uploadToImgBB(req, res, next);
        }
        if (err) {
            return handleUploadError(err, req, res, next);
        }
        
        // Log the parsed data for debugging
        console.log('Form data parsed successfully:');
        console.log('req.body:', req.body);
        console.log('req.files:', req.files);
        console.log('req.file:', req.file);
        
        // Continue to ImgBB upload
        uploadToImgBB(req, res, next);
    });
};

module.exports = {
    uploadSingle,
    uploadSingleOptional,
    uploadFields,
    uploadAny,
    uploadToImgBB,
    processImageUpload,
    handleUploadError,
    imgbbService
};