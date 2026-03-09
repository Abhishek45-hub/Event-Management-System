const express = require('express');
const pool = require('../config/db');
const { authenticate, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [events] = await pool.query(
      `SELECT e.id, e.title, e.description, e.location, e.event_date, e.capacity,
              e.created_by, u.name AS created_by_name,
              COUNT(p.id) AS participant_count
       FROM events e
       LEFT JOIN users u ON u.id = e.created_by
       LEFT JOIN participants p ON p.event_id = e.id
       GROUP BY e.id
       ORDER BY e.event_date ASC`
    );

    return res.status(200).json(events);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch events', error: error.message });
  }
});

router.get('/student/my-registrations/list', authenticate, authorizeRoles('student'), async (req, res) => {
  try {
    const [registrations] = await pool.query(
      `SELECT p.id AS participant_id, p.registered_at, e.id AS event_id, e.title, e.description,
              e.location, e.event_date
       FROM participants p
       INNER JOIN events e ON e.id = p.event_id
       WHERE p.user_id = ?
       ORDER BY e.event_date ASC`,
      [req.user.id]
    );

    return res.status(200).json(registrations);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch registrations', error: error.message });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const [events] = await pool.query('SELECT * FROM events WHERE id = ?', [req.params.id]);

    if (events.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    return res.status(200).json(events[0]);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch event', error: error.message });
  }
});

router.post('/', authenticate, authorizeRoles('admin'), async (req, res) => {
  const { title, description, location, event_date, capacity } = req.body;

  if (!title || !description || !location || !event_date || !capacity) {
    return res.status(400).json({ message: 'All event fields are required' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO events (title, description, location, event_date, capacity, created_by) VALUES (?, ?, ?, ?, ?, ?)',
      [title, description, location, event_date, capacity, req.user.id]
    );

    return res.status(201).json({ message: 'Event created', eventId: result.insertId });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create event', error: error.message });
  }
});

router.put('/:id', authenticate, authorizeRoles('admin'), async (req, res) => {
  const { title, description, location, event_date, capacity } = req.body;

  if (!title || !description || !location || !event_date || !capacity) {
    return res.status(400).json({ message: 'All event fields are required' });
  }

  try {
    const [result] = await pool.query(
      `UPDATE events
       SET title = ?, description = ?, location = ?, event_date = ?, capacity = ?
       WHERE id = ?`,
      [title, description, location, event_date, capacity, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    return res.status(200).json({ message: 'Event updated' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update event', error: error.message });
  }
});

router.delete('/:id', authenticate, authorizeRoles('admin'), async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM events WHERE id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    return res.status(200).json({ message: 'Event deleted' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete event', error: error.message });
  }
});

router.get('/:id/participants', authenticate, authorizeRoles('admin'), async (req, res) => {
  try {
    const [participants] = await pool.query(
      `SELECT p.id, p.registered_at, u.id AS user_id, u.name, u.email
       FROM participants p
       INNER JOIN users u ON u.id = p.user_id
       WHERE p.event_id = ?
       ORDER BY p.registered_at DESC`,
      [req.params.id]
    );

    return res.status(200).json(participants);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch participants', error: error.message });
  }
});

router.post('/:id/register', authenticate, authorizeRoles('student'), async (req, res) => {
  const eventId = req.params.id;

  try {
    const [eventRows] = await pool.query('SELECT id, capacity FROM events WHERE id = ?', [eventId]);

    if (eventRows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const [existingRegistration] = await pool.query(
      'SELECT id FROM participants WHERE user_id = ? AND event_id = ?',
      [req.user.id, eventId]
    );

    if (existingRegistration.length > 0) {
      return res.status(409).json({ message: 'You are already registered for this event' });
    }

    const [registrations] = await pool.query('SELECT COUNT(*) AS count FROM participants WHERE event_id = ?', [
      eventId,
    ]);

    if (registrations[0].count >= eventRows[0].capacity) {
      return res.status(400).json({ message: 'Event is full' });
    }

    await pool.query('INSERT INTO participants (user_id, event_id) VALUES (?, ?)', [req.user.id, eventId]);

    return res.status(201).json({ message: 'Successfully registered for event' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to register for event', error: error.message });
  }
});

module.exports = router;
