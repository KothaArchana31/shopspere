const authService = require('../services/auth.service');
const { asyncHandler, sendSuccess } = require('../utils/http');

const register = asyncHandler(async (req, res) => {
  const data = await authService.register(req.body);
  sendSuccess(res, { status: 201, data, message: 'Account created' });
});

const login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body);
  sendSuccess(res, { data, message: 'Logged in' });
});

const getMe = (req, res) => {
  sendSuccess(res, { data: { user: req.user } });
};

module.exports = { register, login, getMe };
