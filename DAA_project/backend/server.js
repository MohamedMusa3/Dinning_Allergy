const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const ALLOWED_EMAIL_DOMAINS = [
  'gmail.com','outlook.com','hotmail.com','yahoo.com','icloud.com',
  'live.com','msn.com','protonmail.com','aol.com','mail.com',
  'zoho.com','yandex.com','me.com','googlemail.com',
];

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// User schema with validation
const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName:  { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/, 'Invalid email format'],
    },
    password: { type: String, required: true },
    country:  { type: String, required: true, trim: true },
    allergies: { type: [String], default: [] },
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);

// ── Routes ────────────────────────────────────────────────────────────────────

// Health check
app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello from your backend!' });
});

// GET all users (no passwords returned)
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// POST /api/users — Register a new user
app.post('/api/users', async (req, res) => {
  const { firstName, lastName, email, password, country, allergies } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  if (!firstName || !lastName) {
    return res.status(400).json({ error: 'First and last name are required' });
  }
  if (!country) {
    return res.status(400).json({ error: 'Country is required' });
  }
  if (!/^[^\s@]+@[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/.test(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }
  const emailDomain = email.toLowerCase().split('@')[1];
  if (!ALLOWED_EMAIL_DOMAINS.includes(emailDomain)) {
    return res.status(400).json({ error: 'Email domain not accepted. Please use a valid provider (e.g. gmail.com, outlook.com)' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }

  try {
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.toLowerCase(),
      password: hashed,
      country: country.trim(),
      allergies: allergies || [],
    });

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        country: user.country,
        allergies: user.allergies,
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

// POST /api/users/login — Login
app.post('/api/users/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: { _id: user._id, email: user.email, firstName: user.firstName, lastName: user.lastName, allergies: user.allergies },
    });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// ── Restaurant & menu routes (seed data — ready for MongoDB models) ─────────
const restaurantSeed = require('./data/restaurants');

app.get('/api/restaurants', (req, res) => {
  res.json({
    restaurants: restaurantSeed.restaurants,
    source: 'backend',
    city: 'Rochester, NY',
  });
});

app.get('/api/restaurants/:id', (req, res) => {
  const restaurant = restaurantSeed.restaurants.find((r) => r.id === req.params.id);
  if (!restaurant) {
    return res.status(404).json({ error: 'Restaurant not found' });
  }
  res.json(restaurant);
});

app.get('/api/restaurants/:id/menu', (req, res) => {
  const restaurant = restaurantSeed.restaurants.find((r) => r.id === req.params.id);
  if (!restaurant) {
    return res.status(404).json({ error: 'Restaurant not found' });
  }
  const items = restaurantSeed.menus[req.params.id] || restaurantSeed.menus.default;
  res.json({
    restaurantId: req.params.id,
    items,
    source: 'backend',
  });
});

// Root route
app.get('/', (req, res) => {
  res.send('Backend server is running!');
});

module.exports = app;