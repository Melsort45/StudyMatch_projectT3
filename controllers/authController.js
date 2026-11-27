
const fs = require('fs');
const path = require('path');

const usersDataPath = path.join(__dirname, '../data/users.json');

/**
 * @desc    Register a new user account
 * @route   POST /api/auth/signup
 * @access  Public
 */
const signup = (req, res, next) => {
  try {
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      const err = new Error('All fields (fullName, email, password) are required.');
      err.statusCode = 400;
      return next(err);
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      const err = new Error('Please provide a valid email address.');
      err.statusCode = 400;
      return next(err);
    }

    if (password.length < 6) {
      const err = new Error('Password must be at least 6 characters long.');
      err.statusCode = 400;
      return next(err);
    }

    const users = JSON.parse(fs.readFileSync(usersDataPath, 'utf-8'));
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      const err = new Error('This email address is already registered.');
      err.statusCode = 409;
      return next(err);
    }

    const newUser = {
      id: users.length + 1,
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      password,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    fs.writeFileSync(usersDataPath, JSON.stringify(users, null, 2));

    res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      user: { id: newUser.id, fullName: newUser.fullName, email: newUser.email }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user credentials
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      const err = new Error('Please enter both email and password.');
      err.statusCode = 400;
      return next(err);
    }

    const users = JSON.parse(fs.readFileSync(usersDataPath, 'utf-8'));
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase().trim() && u.password === password);

    if (!user) {
      const err = new Error('Invalid email or password.');
      err.statusCode = 401;
      return next(err);
    }

    res.status(200).json({
      success: true,
      message: `Welcome back, ${user.fullName}!`,
      user: { id: user.id, fullName: user.fullName, email: user.email }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { signup, login };