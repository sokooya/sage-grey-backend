const express = require('express');
const {
  getProfile,
  fundAccount,
  withdraw,
  transfer
} = require('../controllers/account.controller');

const router = express.Router();

router.get('/me', getProfile);
router.post('/fund', fundAccount);
router.post('/withdraw', withdraw);
router.post('/transfer', transfer);

module.exports = router;
