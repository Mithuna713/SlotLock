const BASE = 'http://localhost:3000';
const headers = { 'Content-Type': 'application/json' };

(async () => {
  const created = await fetch(`${BASE}/slots`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ resource: 'Race Test 50', startTime: '2026-12-22T10:00:00Z' }),
  });
  const id = (await created.json()).data._id;

  // 50 users try to hold the same slot at the same moment
  const results = await Promise.all(
    Array.from({ length: 50 }, (_, i) =>
      fetch(`${BASE}/slots/${id}/hold`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ userName: `user${i + 1}` }),
      }).then((r) => r.status)
    )
  );

  console.log('Succeeded (200):', results.filter((s) => s === 200).length);
  console.log('Blocked (409):', results.filter((s) => s === 409).length);
})();