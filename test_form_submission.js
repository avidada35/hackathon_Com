// Simple test to verify form submission
async function testAddItem() {
    console.log('Testing form submission...');
    
    // Log what we're doing
    console.log('1. First, let\'s check server status');
    
    try {
        const response = await fetch('http://localhost:3000');
        console.log('Server is responding, status:', response.status);
    } catch (error) {
        console.log('Server check failed:', error.message);
        return;
    }
    
    console.log('2. Now let\'s test the admin login');
    console.log('Visit: http://localhost:3000/admin/login.html');
    console.log('Use credentials: admin / admin123');
    console.log('3. Then try adding an item with the form');
}

// Test function
testAddItem();