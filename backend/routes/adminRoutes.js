const express = require('express');
const {
  addFaculty,
  facultyList,
  pendingVisits,
  approveVisit,
  rejectVisit,
  generatePayslip,
  downloadPayslip,
  payslipList
} = require('../controllers/adminController');
const { protect, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/admin/add-faculty', protect, requireAdmin, addFaculty);
router.get('/admin/faculty-list', protect, requireAdmin, facultyList);
router.get('/admin/pending-visits', protect, requireAdmin, pendingVisits);
router.put('/admin/approve-visit', protect, requireAdmin, approveVisit);
router.put('/admin/reject-visit', protect, requireAdmin, rejectVisit);
router.post('/admin/generate-payslip', protect, requireAdmin, generatePayslip);
router.get('/admin/download-payslip/:id', protect, requireAdmin, downloadPayslip);
router.get('/admin/payslips', protect, requireAdmin, payslipList);

module.exports = router;
