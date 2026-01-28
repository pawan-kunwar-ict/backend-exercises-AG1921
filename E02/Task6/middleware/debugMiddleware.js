// Debug mode middleware for DELETE protection
export const requireDebug = (req, res, next) => {
  console.log('DEBUG MIDDLEWARE: Checking debug mode...');
  console.log('Query parameter debug:', req.query.debug);
  
  const debug = req.query.debug;

  if (!debug || debug !== 'true') {
    console.log('DEBUG MIDDLEWARE: Debug mode missing! Returning error.');
    return res.status(400).json({
      error: 'Debug mode required. Add ?debug=true to access this endpoint'
    });
  }

  console.log('DEBUG MIDDLEWARE: Debug mode OK!');
  req.debugMode = true;
  next();
};