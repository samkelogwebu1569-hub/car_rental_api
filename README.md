# Qent Car Rental API

Backend REST API for the Qent Car Rental System built with Express.js and SQLite.

## Setup

```bash
npm install
```

## Run

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The API runs on `http://localhost:3000` by default.

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Create a new account |
| POST | `/api/auth/signin` | Login with email & password |
| POST | `/api/auth/reset-password` | Request password reset OTP |
| POST | `/api/auth/verify-otp` | Verify OTP code |
| POST | `/api/auth/verify-phone` | Send phone verification code |

### Cars
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cars` | List all available cars |
| GET | `/api/cars/categories` | List car categories |
| GET | `/api/cars/:id` | Get car details |
| POST | `/api/cars/:id/book` | Book a car (auth required) |

**Query filters for `/api/cars`:** `category`, `min_price`, `max_price`, `transmission`, `search`

### Bookings (auth required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/bookings` | List user's bookings |
| GET | `/api/bookings/:id` | Get booking details |
| PATCH | `/api/bookings/:id/cancel` | Cancel a booking |

### User (auth required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/user/profile` | Get user profile |
| PUT | `/api/user/profile` | Update profile |
| PUT | `/api/user/password` | Change password |

## Environment Variables

Copy `.env.example` to `.env` and update:

```
PORT=3000
JWT_SECRET=your_jwt_secret_key_change_this
```

## Database

Uses SQLite (`database.db`), auto-created on first run with sample car data.
