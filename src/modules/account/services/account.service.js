const mongoose = require('mongoose');
const User = require('../../user/models/user.model');
const AppError = require('../../../common/errors/AppError');

const toUserPayload = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  balance: user.balance
});

const getProfile = async (user) => ({ user: toUserPayload(user) });

const fundAccount = async ({ userId, amount }) => {
  const parsedAmount = Number(amount);

  if (!parsedAmount || parsedAmount <= 0) {
    throw new AppError('Deposit must be greater than zero.', 400);
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $inc: { balance: parsedAmount } },
    { new: true }
  );

  return { balance: user.balance };
};

const withdraw = async ({ userId, amount }) => {
  const parsedAmount = Number(amount);

  if (!parsedAmount || parsedAmount <= 0) {
    throw new AppError('Withdrawal amount must be greater than zero.', 400);
  }

  const user = await User.findOneAndUpdate(
    { _id: userId, balance: { $gte: parsedAmount } },
    { $inc: { balance: -parsedAmount } },
    { new: true }
  );

  if (!user) {
    throw new AppError('Insufficient funds.', 400);
  }

  return { balance: user.balance };
};

const transfer = async ({ sender, amount, targetEmail }) => {
  const parsedAmount = Number(amount);
  const normalizedTargetEmail = targetEmail?.toLowerCase?.();

  if (!parsedAmount || parsedAmount <= 0) {
    throw new AppError('Transfer amount must be greater than zero.', 400);
  }

  if (!normalizedTargetEmail) {
    throw new AppError('Target email is required.', 400);
  }

  if (normalizedTargetEmail === sender.email) {
    throw new AppError('Cannot transfer to the same account.', 400);
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const target = await User.findOne({ email: normalizedTargetEmail }).session(session);

    if (!target) {
      throw new AppError('Recipient not found.', 404);
    }

    const updatedSender = await User.findOneAndUpdate(
      { _id: sender.id, balance: { $gte: parsedAmount } },
      { $inc: { balance: -parsedAmount } },
      { new: true, session }
    );

    if (!updatedSender) {
      throw new AppError('Insufficient funds.', 400);
    }

    const updatedReceiver = await User.findByIdAndUpdate(
      target.id,
      { $inc: { balance: parsedAmount } },
      { new: true, session }
    );

    await session.commitTransaction();
    return { from: updatedSender.balance, to: updatedReceiver.balance };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

module.exports = {
  getProfile,
  fundAccount,
  withdraw,
  transfer
};
