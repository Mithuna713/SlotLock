const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const slotRoutes = require('./routes/slotRoutes');
const errorHandler = require('./middleware/errorHandler');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

app.use(cors());
app.use(express.json());

app.use('/', slotRoutes);

app.use(errorHandler);

const connectDB = async () => {
  if (!MONGO_URI) {
    throw new Error('MONGO_URI not set in .env');
  }
  await mongoose.connect(MONGO_URI);
};

const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }
};

start();

module.exports = app;
