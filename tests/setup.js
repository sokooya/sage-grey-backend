const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server');
const connectDB = require('../src/config/db');

let mongoServer;
jest.setTimeout(60000);

beforeAll(async () => {
  mongoServer = await MongoMemoryReplSet.create({
    replSet: { count: 1, storageEngine: 'wiredTiger' }
  });
  process.env.MONGO_URI = mongoServer.getUri();
  await connectDB();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
});
