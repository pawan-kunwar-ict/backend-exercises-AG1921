// Check if user is admin
export const isAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Please log in to access this resource'
    });
  }
  
  if (req.user.role === 'admin') {
    return next();
  }
  
  res.status(403).json({
    success: false,
    error: 'Access denied. Admin privileges required.'
  });
};