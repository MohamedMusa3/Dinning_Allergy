const { chromium } = require('playwright');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../backend/server');

let browser;
let page;
let mongoServer;

beforeAll(async () => {
  // Start MongoDB memory server
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);

  // Start Express server
  const server = app.listen(5000);

  // Launch browser
  browser = await chromium.launch();
  page = await browser.newPage();
});

afterAll(async () => {
  await browser.close();
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  // Clear the User collection before each test
  await mongoose.connection.collection('users').deleteMany({});
  
  // Navigate to the frontend application
  await page.goto('http://localhost:3000');
});

describe('Registration Flow E2E', () => {
  test('successful registration flow', async () => {
    // Click the registration button
    await page.click('button:has-text("Create Your Profile")');

    // Fill in step 1
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button:has-text("Next")');

    // Fill in step 2
    await page.fill('input[name="allergies"]', 'peanuts, shellfish');
    await page.click('button:has-text("Submit")');

    // Wait for success message
    await page.waitForSelector('.success-message');
    expect(await page.textContent('.success-message')).toContain('Registration successful');

    // Verify user in database
    const user = await mongoose.connection.collection('users').findOne({ email: 'test@example.com' });
    expect(user).toBeTruthy();
    expect(user.allergies).toEqual(['peanuts', 'shellfish']);
  });

  test('validation errors in registration flow', async () => {
    // Click the registration button
    await page.click('button:has-text("Create Your Profile")');

    // Try to proceed without filling required fields
    await page.click('button:has-text("Next")');
    expect(await page.textContent('.error-message')).toContain('Please enter both email and password');

    // Try with invalid email
    await page.fill('input[name="email"]', 'invalid-email');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button:has-text("Next")');
    expect(await page.textContent('.error-message')).toContain('Invalid email format');
  });

  test('duplicate email registration', async () => {
    // Create a user first
    await mongoose.connection.collection('users').insertOne({
      email: 'test@example.com',
      password: 'hashedpassword',
      allergies: ['peanuts']
    });

    // Try to register with same email
    await page.click('button:has-text("Create Your Profile")');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button:has-text("Next")');
    await page.fill('input[name="allergies"]', 'shellfish');
    await page.click('button:has-text("Submit")');

    expect(await page.textContent('.error-message')).toContain('Email already exists');
  });

  test('server error handling', async () => {
    // Mock server error
    await page.route('/api/users', route => route.fulfill({
      status: 500,
      body: JSON.stringify({ error: 'Internal server error' })
    }));

    // Attempt registration
    await page.click('button:has-text("Create Your Profile")');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button:has-text("Next")');
    await page.fill('input[name="allergies"]', 'peanuts');
    await page.click('button:has-text("Submit")');

    expect(await page.textContent('.error-message')).toContain('Error submitting form');
  });
}); 