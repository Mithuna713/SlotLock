const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const slotRoutes = require('./routes/slotRoutes');
const authRoutes = require('./routes/authRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/', slotRoutes);

app.use(errorHandler);

const start = async () => {
  try {
    if (!process.env.MONGO_URI) throw new Error('MONGO_URI not set in .env');
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET not set in .env');
    await mongoose.connect(process.env.MONGO_URI);
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error('Failed to start:', err.message);
    process.exit(1);
  }
};

start();