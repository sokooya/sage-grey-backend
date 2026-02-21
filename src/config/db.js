const mongoose = require('mongoose');

const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) {
    return mongoose.connection.asPromise();
  }

  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sagegrey-wallet';
  const options = {
    autoIndex: true,
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 10000
  };

  return mongoose.connect(uri, options);
};

module.exports = connectDB;
