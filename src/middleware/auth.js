const mongoose = require('mongoose');
const User = require('../modules/user/models/user.model');

const fauxAuth = async (req, res, next) => {
  const header = req.header('Authorization');

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization header missing or malformed.' });
  }

  const token = header.slice(7).trim();

  if (!mongoose.isValidObjectId(token)) {
    return res.status(401).json({ message: 'Invalid token.' });
  }

  try {
    const user = await User.findById(token);

    if (!user) {
      return res.status(401).json({ message: 'User not found for token.' });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = fauxAuth;
