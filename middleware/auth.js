// Authentication middleware for protecting admin routes

const requireAuth = (req, res, next) => {
    if (req.session && req.session.authenticated && req.session.userId) {
        // User is authenticated
        return next();
    } else {
        // User is not authenticated
        // Check if this is an API request (AJAX, fetch, etc.)
        const isApiRequest = req.headers.accept && req.headers.accept.includes('application/json') ||
                            req.headers['x-requested-with'] === 'XMLHttpRequest' ||
                            req.path.startsWith('/admin/') && req.method !== 'GET';
        
        if (isApiRequest) {
            // API request - return JSON error
            return res.status(401).json({ error: 'Authentication required' });
        } else {
            // HTML request - redirect to login
            return res.redirect('/admin/login.html');
        }
    }
};

const isAuthenticated = (req, res, next) => {
    req.isAuthenticated = !!(req.session && req.session.authenticated && req.session.userId);
    next();
};

const loginUser = (req, userId, username) => {
    req.session.authenticated = true;
    req.session.userId = userId;
    req.session.username = username;
};

const logoutUser = (req) => {
    req.session.destroy();
};

const getCurrentUser = (req) => {
    if (req.session && req.session.authenticated) {
        return {
            id: req.session.userId,
            username: req.session.username
        };
    }
    return null;
};

module.exports = {
    requireAuth,
    isAuthenticated,
    loginUser,
    logoutUser,
    getCurrentUser
};