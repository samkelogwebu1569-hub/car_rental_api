const express = require('express');
const db = require('../config/database');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/cars - List all available cars
router.get('/', (req, res) => {
  const { category, min_price, max_price, transmission, search } = req.query;

  let query = 'SELECT * FROM cars WHERE available = 1';
  const params = [];

  if (category) {
    query += ' AND category = ?';
    params.push(category);
  }
  if (min_price) {
    query += ' AND price_per_day >= ?';
    params.push(Number(min_price));
  }
  if (max_price) {
    query += ' AND price_per_day <= ?';
    params.push(Number(max_price));
  }
  if (transmission) {
    query += ' AND transmission = ?';
    params.push(transmission);
  }
  if (search) {
    query += ' AND (brand LIKE ? OR model LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY rating DESC';

  const cars = db.prepare(query).all(...params);
  res.json({ cars, total: cars.length });
});

// GET /api/cars/categories - List car categories
router.get('/categories', (req, res) => {
  const categories = db.prepare(
    'SELECT DISTINCT category, COUNT(*) as count FROM cars WHERE available = 1 GROUP BY category'
  ).all();
  res.json({ categories });
});

// GET /api/cars/:id - Get car details
router.get('/:id', (req, res) => {
  const car = db.prepare('SELECT * FROM cars WHERE id = ?').get(req.params.id);
  if (!car) {
    return res.status(404).json({ message: 'Car not found' });
  }
  res.json({ car });
});

// POST /api/cars/:id/book - Book a car (requires auth)
router.post('/:id/book', auth, (req, res) => {
  const { start_date, end_date } = req.body;

  if (!start_date || !end_date) {
    return res.status(400).json({ message: 'Start date and end date are required' });
  }

  const car = db.prepare('SELECT * FROM cars WHERE id = ? AND available = 1').get(req.params.id);
  if (!car) {
    return res.status(404).json({ message: 'Car not found or not available' });
  }

  const days = Math.ceil((new Date(end_date) - new Date(start_date)) / (1000 * 60 * 60 * 24));
  if (days <= 0) {
    return res.status(400).json({ message: 'End date must be after start date' });
  }

  const total_price = days * car.price_per_day;

  const result = db.prepare(
    'INSERT INTO bookings (user_id, car_id, start_date, end_date, total_price) VALUES (?, ?, ?, ?, ?)'
  ).run(req.user.id, car.id, start_date, end_date, total_price);

  res.status(201).json({
    message: 'Booking created successfully',
    booking: {
      id: result.lastInsertRowid,
      car: `${car.brand} ${car.model}`,
      start_date,
      end_date,
      days,
      total_price,
      status: 'pending'
    }
  });
});

module.exports = router;
