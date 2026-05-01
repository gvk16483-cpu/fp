const Visit = require('../models/Visit');

const AMOUNT_PER_VISIT = 10000;
const MAX_MONTHLY_AMOUNT = 30000;
const MAX_PAID_VISITS = 3;

const monthKeyFromDate = (date) =>
  `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;

const markVisit = async (req, res) => {
  try {
    const { date } = req.body;

    if (!date) {
      return res.status(400).json({ message: 'date is required' });
    }

    const normalizedDate = new Date(`${date}T00:00:00.000Z`);
    if (Number.isNaN(normalizedDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date format' });
    }

    const visit = await Visit.create({
      faculty_id: req.user._id,
      date: normalizedDate,
      status: 'Pending'
    });

    return res.status(201).json({
      message: 'Visit marked successfully and is pending admin approval',
      visit
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'A visit already exists for this date' });
    }
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const facultyVisits = async (req, res) => {
  try {
    const visits = await Visit.find({ faculty_id: req.user._id }).sort({ date: -1, createdAt: -1 });
    return res.status(200).json(visits);
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const earningsSummary = async (req, res) => {
  try {
    const visits = await Visit.find({ faculty_id: req.user._id, status: 'Approved' }).sort({ date: -1 });
    const monthlyMap = {};

    visits.forEach((visit) => {
      const month = monthKeyFromDate(new Date(visit.date));
      monthlyMap[month] ||= [];
      monthlyMap[month].push(visit);
    });

    const summary = Object.entries(monthlyMap)
      .sort(([monthA], [monthB]) => monthB.localeCompare(monthA))
      .map(([month, monthVisits]) => {
        const counted_visits = Math.min(monthVisits.length, MAX_PAID_VISITS);
        return {
          month,
          approved_visits: monthVisits.length,
          counted_visits,
          total_amount: Math.min(counted_visits * AMOUNT_PER_VISIT, MAX_MONTHLY_AMOUNT),
          extra_unpaid_visits: Math.max(monthVisits.length - MAX_PAID_VISITS, 0)
        };
      });

    return res.status(200).json({
      amount_per_visit: AMOUNT_PER_VISIT,
      max_monthly_amount: MAX_MONTHLY_AMOUNT,
      summary
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  markVisit,
  facultyVisits,
  earningsSummary
};
