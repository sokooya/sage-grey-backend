require('dotenv').config();

const express = require('express');
const userRoutes = require('./modules/user/routes/user.routes');
const accountRoutes = require('./modules/account/routes/account.routes');
const auth = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json());
app.use('/api/users', userRoutes);
app.use('/api/accounts', auth, accountRoutes);
app.use(errorHandler);

module.exports = app;
