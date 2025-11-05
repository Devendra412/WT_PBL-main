const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
  // Get token from header
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  console.log('Token received:', token); // Log to see the token

  if (!token) {
    return res.status(401).json({ msg: 'No token, authorization denied' });
  }

  // Special handling for dummy token
  if (token === 'dummy_admin_token') {
    req.user = { id: 'admin', role: 'admin' };
    return next();
  }

  try {
    // Verify and decode the JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Decoded token:', decoded); // Log to see the decoded token structure

    // Flatten the structure if necessary
    req.user = decoded.user || decoded;  // Ensure you're setting the correct structure for req.user

    next();
  } catch (err) {
    console.error('Token verification failed:', err.message);
    res.status(401).json({ msg: 'Token is not valid' });
  }
}

module.exports = authMiddleware;

// Middleware for admin access
exports.adminAuth = function(req, res, next) {
  authMiddleware(req, res, () => {
    console.log('req.user:', req.user);  // Log to see what req.user contains before checking the role

    if (req.user && req.user.role === 'admin') {
      next();
    } else {
      res.status(403).json({ msg: 'Access denied. Admin privileges required.' });
    }
  });
};
