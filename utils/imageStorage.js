/**
 * Image Storage Management Utilities for Lost & Found Portal
 */

const fs = require('fs');
const path = require('path');

class ImageStorageManager {
    constructor(uploadsDir = 'uploads') {
        this.uploadsDir = path.join(__dirname, '..', uploadsDir);
        this.ensureUploadsDirExists();
    }

    /**
     * Ensure uploads directory exists
     */
    ensureUploadsDirExists() {
        if (!fs.existsSync(this.uploadsDir)) {
            fs.mkdirSync(this.uploadsDir, { recursive: true });
            console.log('Created uploads directory:', this.uploadsDir);
        }
    }

    /**
     * Get image stats (count, total size, etc.)
     */
    getImageStats() {
        try {
            const files = fs.readdirSync(this.uploadsDir);
            const imageFiles = files.filter(file => this.isImageFile(file));
            
            let totalSize = 0;
            const stats = imageFiles.map(file => {
                const filePath = path.join(this.uploadsDir, file);
                const stat = fs.statSync(filePath);
                totalSize += stat.size;
                return {
                    filename: file,
                    size: stat.size,
                    created: stat.birthtime,
                    modified: stat.mtime
                };
            });

            return {
                count: imageFiles.length,
                totalSize: totalSize,
                totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2),
                files: stats
            };
        } catch (error) {
            console.error('Error getting image stats:', error);
            return { count: 0, totalSize: 0, totalSizeMB: '0.00', files: [] };
        }
    }

    /**
     * Check if file is an image
     */
    isImageFile(filename) {
        const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
        const ext = path.extname(filename).toLowerCase();
        return imageExtensions.includes(ext);
    }

    /**
     * Clean up orphaned images (images not referenced in database)
     */
    async cleanupOrphanedImages(activeImagePaths) {
        try {
            const files = fs.readdirSync(this.uploadsDir);
            const imageFiles = files.filter(file => this.isImageFile(file));
            
            const orphanedFiles = [];
            
            imageFiles.forEach(file => {
                const imagePath = `/uploads/${file}`;
                if (!activeImagePaths.includes(imagePath)) {
                    orphanedFiles.push(file);
                }
            });

            // Remove orphaned files
            orphanedFiles.forEach(file => {
                const filePath = path.join(this.uploadsDir, file);
                try {
                    fs.unlinkSync(filePath);
                    console.log('Removed orphaned image:', file);
                } catch (error) {
                    console.error('Error removing orphaned image:', file, error);
                }
            });

            return {
                cleaned: orphanedFiles.length,
                files: orphanedFiles
            };
        } catch (error) {
            console.error('Error cleaning up images:', error);
            return { cleaned: 0, files: [] };
        }
    }

    /**
     * Get image info by filename
     */
    getImageInfo(filename) {
        try {
            const filePath = path.join(this.uploadsDir, filename);
            if (!fs.existsSync(filePath)) {
                return null;
            }

            const stats = fs.statSync(filePath);
            return {
                filename: filename,
                path: filePath,
                size: stats.size,
                sizeMB: (stats.size / (1024 * 1024)).toFixed(2),
                created: stats.birthtime,
                modified: stats.mtime,
                isImage: this.isImageFile(filename)
            };
        } catch (error) {
            console.error('Error getting image info:', error);
            return null;
        }
    }

    /**
     * Create placeholder image if needed
     */
    createPlaceholderImage() {
        const placeholderPath = path.join(this.uploadsDir, 'placeholder.svg');
        
        if (!fs.existsSync(placeholderPath)) {
            const placeholderSVG = `<svg width="300" height="200" xmlns="http://www.w3.org/2000/svg">
  <rect width="300" height="200" fill="#f5f5f5" stroke="#ddd" stroke-width="2"/>
  <text x="150" y="90" font-family="Arial" font-size="16" fill="#999" text-anchor="middle">No Image</text>
  <text x="150" y="110" font-family="Arial" font-size="14" fill="#999" text-anchor="middle">Available</text>
  <circle cx="150" cy="130" r="20" fill="none" stroke="#ddd" stroke-width="2"/>
  <path d="M140 130 L160 130 M150 120 L150 140" stroke="#ddd" stroke-width="2"/>
</svg>`;
            
            try {
                fs.writeFileSync(placeholderPath, placeholderSVG);
                console.log('Created placeholder image:', placeholderPath);
            } catch (error) {
                console.error('Error creating placeholder image:', error);
            }
        }
    }
}

module.exports = ImageStorageManager;