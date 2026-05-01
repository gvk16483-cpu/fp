const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Faculty = require('../models/Faculty');

const allowedDomain = '@vnrvjiet.in';

const signToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: '1d'
  });

const adminSignup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    if (!email.toLowerCase().endsWith(allowedDomain)) {
      return res.status(400).json({ message: 'Only @vnrvjiet.in email addresses are allowed' });
    }

    const [existingAdmin, existingFaculty] = await Promise.all([
      Admin.findOne({ email: email.toLowerCase() }),
      Faculty.findOne({ email: email.toLowerCase() })
    ]);
    if (existingAdmin || existingFaculty) {
      return res.status(400).json({ message: 'An account already exists with this email' });
    }

    const admin = await Admin.create({
      name,
      email: email.toLowerCase(),
      password: await bcrypt.hash(password, 10)
    });

    return res.status(201).json({
      message: 'Admin signup successful',
      token: signToken({ id: admin._id, role: 'admin' }),
      user: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: 'admin'
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const normalizedEmail = email.toLowerCase();
    const admin = await Admin.findOne({ email: normalizedEmail });
    if (admin) {
      const match = await bcrypt.compare(password, admin.password);
      if (!match) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      return res.status(200).json({
        message: 'Login successful',
        token: signToken({ id: admin._id, role: 'admin' }),
        user: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: 'admin'
        }
      });
    }

    const faculty = await Faculty.findOne({ email: normalizedEmail });
    if (!faculty) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(password, faculty.password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    return res.status(200).json({
      message: 'Login successful',
      token: signToken({ id: faculty._id, role: 'faculty' }),
      user: {
        id: faculty._id,
        name: faculty.name,
        email: faculty.email,
        role: 'faculty',
        created_by_admin: faculty.created_by_admin
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  adminSignup,
  login
};
