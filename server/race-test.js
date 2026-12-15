const BASE = 'http://localhost:3000';
const headers = { 'Content-Type': 'application/json' };
const run = Date.now();

(async () => {
  // 50 different users register and log in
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

  const created = await fetch(`${BASE}/slots`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ resource: 'Race Test 50', startTime: '2026-12-30T10:00:00Z' }),
  });
  const id = (await created.json()).data._id;

  // All 50 try to hold the same slot at the same moment
  const results = await Promise.all(
    tokens.map((token) =>
      fetch(`${BASE}/slots/${id}/hold`, {
        method: 'POST',
        headers: { ...headers, Authorization: `Bearer ${token}` },
      }).then((r) => r.status)
    )
  );

  console.log('Succeeded (200):', results.filter((s) => s === 200).length);
  console.log('Blocked (409):', results.filter((s) => s === 409).length);
})();