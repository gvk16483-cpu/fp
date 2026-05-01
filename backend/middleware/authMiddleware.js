const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Faculty = require('../models/Faculty');

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, token missing' });
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role === 'admin') {
      const admin = await Admin.findById(decoded.id).select('-password');
      if (!admin) {
        return res.status(401).json({ message: 'Admin not found' });
      }
      req.user = { ...admin.toObject(), role: 'admin' };
      return next();
    }

    if (decoded.role === 'faculty') {
      const faculty = await Faculty.findById(decoded.id).select('-password');
      if (!faculty) {
        return res.status(401).json({ message: 'Faculty not found' });
      }
      req.user = { ...faculty.toObject(), role: 'faculty' };
      return next();
    }

    return res.status(401).json({ message: 'Invalid token role' });
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access only' });
  }
  next();
};

const requireFaculty = (req, res, next) => {
  if (!req.user || req.user.role !== 'faculty') {
    return res.status(403).json({ message: 'Faculty access only' });
  }
  next();
};

module.exports = {
  protect,
  requireAdmin,
  requireFaculty
};
