const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

class ImgBBService {
    constructor() {
        this.apiKey = '5b68cc3aa434018cd6a10e895ce3d028';
        this.baseURL = 'https://api.imgbb.com/1/upload';
    }

    /**
     * Upload image to ImgBB
     * @param {Buffer|string} imageData - Image buffer or base64 string
     * @param {string} imageName - Name for the image
     * @returns {Promise<Object>} Upload response with image URLs
     */
    async uploadImage(imageData, imageName = 'lost_item_image') {
        try {
            const formData = new FormData();
            formData.append('key', this.apiKey);
            
            // Convert buffer to base64 if needed
            let base64Image;
            if (Buffer.isBuffer(imageData)) {
                base64Image = imageData.toString('base64');
            } else if (typeof imageData === 'string') {
                base64Image = imageData;
            } else {
                throw new Error('Invalid image data format');
            }
            
            formData.append('image', base64Image);
            formData.append('name', imageName);
            
            const response = await axios.post(this.baseURL, formData, {
                headers: {
                    ...formData.getHeaders(),
                },
                timeout: 30000 // 30 second timeout
            });

            if (response.data && response.data.success) {
                return {
                    success: true,
                    data: {
                        id: response.data.data.id,
                        title: response.data.data.title,
                        url: response.data.data.url,
                        display_url: response.data.data.display_url,
                        width: response.data.data.width,
                        height: response.data.data.height,
                        size: response.data.data.size,
                        delete_url: response.data.data.delete_url,
                        thumb: response.data.data.thumb,
                        medium: response.data.data.medium
                    }
                };
            } else {
                throw new Error('ImgBB upload failed: ' + (response.data?.error?.message || 'Unknown error'));
            }
        } catch (error) {
            console.error('ImgBB upload error:', error.message);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Upload image from file path
     * @param {string} filePath - Path to the image file
     * @param {string} imageName - Name for the image
     * @returns {Promise<Object>} Upload response
     */
    async uploadImageFromFile(filePath, imageName) {
        try {
            const imageBuffer = fs.readFileSync(filePath);
            return await this.uploadImage(imageBuffer, imageName);
        } catch (error) {
            console.error('Error reading file for ImgBB upload:', error.message);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Validate image file
     * @param {Object} file - Multer file object
     * @returns {boolean} Is valid image
     */
    isValidImage(file) {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
        const maxSize = 32 * 1024 * 1024; // 32MB (ImgBB limit)
        
        return allowedTypes.includes(file.mimetype) && file.size <= maxSize;
    }

    /**
     * Generate a unique image name
     * @param {string} originalName - Original filename
     * @returns {string} Unique image name
     */
    generateImageName(originalName = 'image') {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(2, 8);
        const ext = originalName.split('.').pop() || 'jpg';
        return `lost_item_${timestamp}_${random}.${ext}`;
    }
}

module.exports = new ImgBBService();