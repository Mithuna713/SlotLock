require('dotenv').config();
const mongoose = require('mongoose');
const Slot = require('./models/Slot');

const BASE = 'http://localhost:3000';
const headers = { 'Content-Type': 'application/json' };
const run = Date.now();

(async () => {
  // 50 different users register
  const tokens = await Promise.all(
    Array.from({ length: 50 }, async (_, i) => {
      const r = await fetch(`${BASE}/auth/register`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: `racer${run}_${i}`,
          email: `racer${run}_${i}@test.com`,
          password: 'secret123',
        }),
      });
      return (await r.json()).token;
    })
  );

  await mongoose.connect(process.env.MONGO_URI);
  const slot = await Slot.create({ resource: 'Race Test 50', startTime: new Date('2026-12-30T10:00:00Z') });
  await mongoose.disconnect();

  // All 50 try to hold the same slot at the same moment
  const results = await Promise.all(
    tokens.map((token) =>
      fetch(`${BASE}/slots/${slot._id}/hold`, {
        method: 'POST',
        headers: { ...headers, Authorization: `Bearer ${token}` },
      }).then((r) => r.status)
    )
  );

  console.log('Succeeded (200):', results.filter((s) => s === 200).length);
  console.log('Blocked (409):', results.filter((s) => s === 409).length);
})();