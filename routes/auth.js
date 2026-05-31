const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');

const router = express.Router();

// POST /api/auth/signup
router.post('/signup', [
  body('full_name').notEmpty().withMessage('Full name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('country').optional()
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { full_name, email, password, country } = req.body;

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(400).json({ message: 'Email already registered' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);

  const result = db.prepare(
    'INSERT INTO users (full_name, email, password, country) VALUES (?, ?, ?, ?)'
  ).run(full_name, email, hashedPassword, country || null);

  const token = jwt.sign({ id: result.lastInsertRowid, email }, process.env.JWT_SECRET, { expiresIn: '7d' });

  res.status(201).json({
    message: 'Account created successfully',
    token,
    user: { id: result.lastInsertRowid, full_name, email, country }
  });
});

// POST /api/auth/signin
router.post('/signin', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const validPassword = bcrypt.compareSync(password, user.password);
  if (!validPassword) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });

  res.json({
    message: 'Login successful',
    token,
    user: { id: user.id, full_name: user.full_name, email: user.email, country: user.country }
  });
});

// POST /api/auth/reset-password
router.post('/reset-password', [
  body('email').isEmail().withMessage('Valid email is required')
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email } = req.body;

  const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (!user) {
    return res.status(404).json({ message: 'No account found with this email' });
  }

  const otp = Math.floor(1000 + Math.random() * 9000).toString();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

  db.prepare('UPDATE users SET otp_code = ?, otp_expires_at = ? WHERE id = ?')
    .run(otp, expiresAt, user.id);

  res.json({
    message: 'OTP sent to your email/phone',
    otp_hint: otp // In production, send via SMS/email instead
  });
});

// POST /api/auth/verify-otp
router.post('/verify-otp', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('otp').isLength({ min: 4, max: 4 }).withMessage('OTP must be 4 digits')
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, otp } = req.body;

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  if (user.otp_code !== otp) {
    return res.status(400).json({ message: 'Invalid OTP code' });
  }

  if (new Date(user.otp_expires_at) < new Date()) {
    return res.status(400).json({ message: 'OTP has expired' });
  }

  db.prepare('UPDATE users SET otp_code = NULL, otp_expires_at = NULL WHERE id = ?')
    .run(user.id);

  const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });

  res.json({
    message: 'OTP verified successfully',
    token
  });
});

// POST /api/auth/verify-phone
router.post('/verify-phone', [
  body('phone').notEmpty().withMessage('Phone number is required')
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { phone } = req.body;

  const otp = Math.floor(1000 + Math.random() * 9000).toString();

  res.json({
    message: 'Verification code sent',
    otp_hint: otp // In production, send via SMS
  });
});

module.exports = router;
