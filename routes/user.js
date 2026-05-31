const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/database');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/user/profile - Get user profile (requires auth)
router.get('/profile', auth, (req, res) => {
  const user = db.prepare('SELECT id, full_name, email, phone, country, created_at FROM users WHERE id = ?')
    .get(req.user.id);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json({ user });
});

// PUT /api/user/profile - Update user profile (requires auth)
router.put('/profile', auth, (req, res) => {
  const { full_name, phone, country } = req.body;

  db.prepare('UPDATE users SET full_name = COALESCE(?, full_name), phone = COALESCE(?, phone), country = COALESCE(?, country), updated_at = datetime(\'now\') WHERE id = ?')
    .run(full_name || null, phone || null, country || null, req.user.id);

  const user = db.prepare('SELECT id, full_name, email, phone, country FROM users WHERE id = ?')
    .get(req.user.id);

  res.json({ message: 'Profile updated', user });
});

// PUT /api/user/password - Change password (requires auth)
router.put('/password', auth, (req, res) => {
  const { current_password, new_password } = req.body;

  if (!current_password || !new_password) {
    return res.status(400).json({ message: 'Current and new password are required' });
  }

  if (new_password.length < 6) {
    return res.status(400).json({ message: 'New password must be at least 6 characters' });
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);

  if (!bcrypt.compareSync(current_password, user.password)) {
    return res.status(400).json({ message: 'Current password is incorrect' });
  }

  const hashedPassword = bcrypt.hashSync(new_password, 10);
  db.prepare('UPDATE users SET password = ?, updated_at = datetime(\'now\') WHERE id = ?')
    .run(hashedPassword, req.user.id);

  res.json({ message: 'Password changed successfully' });
});

module.exports = router;
