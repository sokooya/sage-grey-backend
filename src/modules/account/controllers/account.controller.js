const asyncHandler = require('../../../common/utils/asyncHandler');
const accountService = require('../services/account.service');

const getProfile = asyncHandler(async (req, res) => {
  const result = await accountService.getProfile(req.user);
  res.json(result);
});

const fundAccount = asyncHandler(async (req, res) => {
  const result = await accountService.fundAccount({
    userId: req.user.id,
    amount: req.body.amount
  });

  res.json(result);
});

const withdraw = asyncHandler(async (req, res) => {
  const result = await accountService.withdraw({
    userId: req.user.id,
    amount: req.body.amount
  });

  res.json(result);
});

const transfer = asyncHandler(async (req, res) => {
  const result = await accountService.transfer({
    sender: req.user,
    amount: req.body.amount,
    targetEmail: req.body.targetEmail
  });

  res.json(result);
});

module.exports = {
  getProfile,
  fundAccount,
  withdraw,
  transfer
};
