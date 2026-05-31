const express = require('express');
const db = require('../config/database');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/bookings - Get user's bookings (requires auth)
router.get('/', auth, (req, res) => {
  const bookings = db.prepare(`
    SELECT b.*, c.brand, c.model, c.image_url, c.year
    FROM bookings b
    JOIN cars c ON b.car_id = c.id
    WHERE b.user_id = ?
    ORDER BY b.created_at DESC
  `).all(req.user.id);

  res.json({ bookings });
});

// GET /api/bookings/:id - Get booking details (requires auth)
router.get('/:id', auth, (req, res) => {
  const booking = db.prepare(`
    SELECT b.*, c.brand, c.model, c.image_url, c.year, c.price_per_day
    FROM bookings b
    JOIN cars c ON b.car_id = c.id
    WHERE b.id = ? AND b.user_id = ?
  `).get(req.params.id, req.user.id);

  if (!booking) {
    return res.status(404).json({ message: 'Booking not found' });
  }

  res.json({ booking });
});

// PATCH /api/bookings/:id/cancel - Cancel a booking (requires auth)
router.patch('/:id/cancel', auth, (req, res) => {
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user.id);

  if (!booking) {
    return res.status(404).json({ message: 'Booking not found' });
  }

  if (booking.status === 'cancelled') {
    return res.status(400).json({ message: 'Booking is already cancelled' });
  }

  db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run('cancelled', req.params.id);

  res.json({ message: 'Booking cancelled successfully' });
});

module.exports = router;
