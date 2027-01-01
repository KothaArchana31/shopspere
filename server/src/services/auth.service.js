const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

function buildAuthResponse(user) {
  return { user: user.toJSON(), token: signToken(user) };
}

async function register({ name, email, password }) {
  const exists = await User.exists({ email });
  if (exists) {
    throw ApiError.conflict('An account with this email already exists');
  }
  const user = await User.create({ name, email, password });
  return buildAuthResponse(user);
}

async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+password');
  // Same message for unknown email and wrong password to avoid account enumeration.
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }
  return buildAuthResponse(user);
}

module.exports = { register, login };
