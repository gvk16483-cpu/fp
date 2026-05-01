require('dotenv').config();
const bcrypt = require('bcrypt');
const connectDB = require('../config/db');
const Admin = require('../models/Admin');
const Faculty = require('../models/Faculty');
const Visit = require('../models/Visit');
const Payslip = require('../models/Payslip');

const seed = async () => {
  try {
    await connectDB();

    await Promise.all([Admin.deleteMany({}), Faculty.deleteMany({}), Visit.deleteMany({}), Payslip.deleteMany({})]);

    const hashedPassword = await bcrypt.hash('Password@123', 10);

    const admin = await Admin.create({
      name: 'Main Admin',
      email: 'admin@vnrvjiet.in',
      password: hashedPassword
    });

    const faculty = await Faculty.create({
      name: 'Dr. Ravi Kumar',
      email: 'faculty@vnrvjiet.in',
      password: hashedPassword,
      created_by_admin: admin._id
    });

    await Visit.insertMany([
      {
        faculty_id: faculty._id,
        date: new Date('2026-03-03T00:00:00.000Z'),
        status: 'Approved'
      },
      {
        faculty_id: faculty._id,
        date: new Date('2026-03-10T00:00:00.000Z'),
        status: 'Approved'
      },
      {
        faculty_id: faculty._id,
        date: new Date('2026-03-17T00:00:00.000Z'),
        status: 'Approved'
      },
      {
        faculty_id: faculty._id,
        date: new Date('2026-03-24T00:00:00.000Z'),
        status: 'Pending'
      }
    ]);

    console.log('Seed data created successfully');
    console.log('Admin login: admin@vnrvjiet.in / Password@123');
    console.log('Faculty login: faculty@vnrvjiet.in / Password@123');
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seed();
