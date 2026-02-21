const User = require('../models/user.model');
const AppError = require('../../../common/errors/AppError');

const toUserPayload = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  balance: user.balance
});

const createUser = async ({ name, email }) => {
  if (!name || !email) {
    throw new AppError('Name and email are required.', 400);
  }

  try {
    const user = await User.create({ name, email });
    return { token: user.id, user: toUserPayload(user) };
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError('Email already registered.', 409);
    }
    throw error;
  }
};

module.exports = {
  createUser
};
