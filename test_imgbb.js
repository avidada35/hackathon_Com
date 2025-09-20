// Simple test for ImgBB service
const imgbbService = require('./utils/imgbbService');

async function testImgBBService() {
    console.log('Testing ImgBB service...');
    
    // Test with a simple text as base64 (just to test the service)
    const testData = Buffer.from('test image data');
    
    try {
        const result = await imgbbService.uploadImage(testData, 'test_image.jpg');
        console.log('ImgBB test result:', result);
        
        if (result.success) {
            console.log('✅ ImgBB service is working!');
            console.log('Image URL:', result.data.url);
        } else {
            console.log('❌ ImgBB service failed:', result.error);
        }
    } catch (error) {
        console.log('❌ ImgBB service error:', error.message);
    }
}

testImgBBService();