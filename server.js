require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const carRoutes = require('./routes/cars');
const bookingRoutes = require('./routes/bookings');
const userRoutes = require('./routes/user');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/cars', carRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/user', userRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({
    name: 'Qent Car Rental API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      auth: {
        signup: 'POST /api/auth/signup',
        signin: 'POST /api/auth/signin',
        reset_password: 'POST /api/auth/reset-password',
        verify_otp: 'POST /api/auth/verify-otp',
        verify_phone: 'POST /api/auth/verify-phone'
      },
      cars: {
        list: 'GET /api/cars',
        categories: 'GET /api/cars/categories',
        details: 'GET /api/cars/:id',
        book: 'POST /api/cars/:id/book'
      },
      bookings: {
        list: 'GET /api/bookings',
        details: 'GET /api/bookings/:id',
        cancel: 'PATCH /api/bookings/:id/cancel'
      },
      user: {
        profile: 'GET /api/user/profile',
        update_profile: 'PUT /api/user/profile',
        change_password: 'PUT /api/user/password'
      }
    }
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Qent Car Rental API running on http://localhost:${PORT}`);
});
