require('dotenv').config();
const mongoose = require('mongoose');
const Slot = require('./models/Slot');

const RESOURCES = [
  'Seminar Hall 1',
  'Seminar Hall 2',
  'Ragam Hall',
  'Geetham Hall',
  'HPC Lab',
  'NMS Lab',
  'Oracle Lab',
  'Hall 360',
  'Auditorium',
];
const HOURS = [9, 11, 14, 16];
const DAYS = 3;

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  let added = 0;

  for (const resource of RESOURCES) {
    for (let d = 1; d <= DAYS; d++) {
      for (const h of HOURS) {
        const startTime = new Date();
        startTime.setDate(startTime.getDate() + d);
        startTime.setHours(h, 0, 0, 0);
        const exists = await Slot.exists({ resource, startTime });
        if (!exists) {
          await Slot.create({ resource, startTime });
          added++;
        }
      }
    }
  }

  console.log(`Added ${added} slots`);
  await mongoose.disconnect();
})();