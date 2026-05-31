const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '..', 'database.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    phone TEXT,
    country TEXT,
    otp_code TEXT,
    otp_expires_at TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS cars (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    brand TEXT NOT NULL,
    model TEXT NOT NULL,
    year INTEGER NOT NULL,
    price_per_day REAL NOT NULL,
    image_url TEXT,
    category TEXT DEFAULT 'sedan',
    seats INTEGER DEFAULT 4,
    transmission TEXT DEFAULT 'automatic',
    fuel_type TEXT DEFAULT 'petrol',
    available INTEGER DEFAULT 1,
    rating REAL DEFAULT 4.5,
    description TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    car_id INTEGER NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    total_price REAL NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (car_id) REFERENCES cars(id)
  );
`);

// Seed sample cars if table is empty
const carCount = db.prepare('SELECT COUNT(*) as count FROM cars').get();
if (carCount.count === 0) {
  const insertCar = db.prepare(`
    INSERT INTO cars (brand, model, year, price_per_day, image_url, category, seats, transmission, fuel_type, rating, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const cars = [
    ['BMW', 'M4 Competition', 2024, 150, 'https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=800', 'sport', 4, 'automatic', 'petrol', 4.8, 'High-performance luxury sport coupe with twin-turbo inline-6 engine.'],
    ['Mercedes', 'C-Class', 2024, 120, 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800', 'sedan', 5, 'automatic', 'petrol', 4.7, 'Elegant luxury sedan with advanced technology and refined comfort.'],
    ['Audi', 'A5 Sportback', 2024, 130, 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800', 'sedan', 5, 'automatic', 'petrol', 4.6, 'Sleek sportback combining style with practicality.'],
    ['Toyota', 'Fortuner', 2024, 100, 'https://images.unsplash.com/photo-1625231334168-25be0cb4487d?w=800', 'suv', 7, 'automatic', 'diesel', 4.5, 'Rugged SUV built for adventure and family trips.'],
    ['Volkswagen', 'Golf GTI', 2024, 90, 'https://images.unsplash.com/photo-1619405399517-d7fce0f13302?w=800', 'hatchback', 5, 'manual', 'petrol', 4.4, 'Iconic hot hatch with turbocharged performance.'],
    ['Ford', 'Mustang GT', 2024, 160, 'https://images.unsplash.com/photo-1584345604476-8ec5f82d661f?w=800', 'sport', 4, 'manual', 'petrol', 4.9, 'American muscle car with a 5.0L V8 engine.'],
    ['Range Rover', 'Sport', 2024, 200, 'https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?w=800', 'suv', 5, 'automatic', 'diesel', 4.8, 'Premium luxury SUV with commanding road presence.'],
    ['Honda', 'Civic Type R', 2024, 110, 'https://images.unsplash.com/photo-1679239872433-81d0ce3a3942?w=800', 'sport', 4, 'manual', 'petrol', 4.6, 'Track-focused hot hatch with VTEC turbo power.']
  ];

  const insertMany = db.transaction((cars) => {
    for (const car of cars) {
      insertCar.run(...car);
    }
  });

  insertMany(cars);
  console.log('Seeded 8 sample cars into database');
}

module.exports = db;
