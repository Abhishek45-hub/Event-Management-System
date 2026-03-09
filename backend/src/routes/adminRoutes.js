const express = require('express');
const pool = require('../config/db');
const { authenticate, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/dashboard-stats', authenticate, authorizeRoles('admin'), async (req, res) => {
  try {
    const [[events]] = await pool.query('SELECT COUNT(*) AS totalEvents FROM events');
    const [[students]] = await pool.query("SELECT COUNT(*) AS totalStudents FROM users WHERE role = 'student'");
    const [[participants]] = await pool.query('SELECT COUNT(*) AS totalRegistrations FROM participants');

    return res.status(200).json({
      totalEvents: events.totalEvents,
      totalStudents: students.totalStudents,
      totalRegistrations: participants.totalRegistrations,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch admin stats', error: error.message });
  }
});

router.get('/participants', authenticate, authorizeRoles('admin'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.id, p.registered_at, u.id AS student_id, u.name AS student_name, u.email,
              e.id AS event_id, e.title AS event_title, e.event_date
       FROM participants p
       INNER JOIN users u ON u.id = p.user_id
       INNER JOIN events e ON e.id = p.event_id
       ORDER BY p.registered_at DESC`
    );

    return res.status(200).json(rows);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch participants', error: error.message });
  }
});

module.exports = router;
