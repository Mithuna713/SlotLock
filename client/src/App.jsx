import { useEffect, useState } from 'react';
import axios from 'axios';

const API = 'http://localhost:3000';
const TABS = ['all', 'available', 'held', 'booked'];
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

export default function App() {
  const [slots, setSlots] = useState([]);
  const [userName, setUserName] = useState(localStorage.getItem('slotlock-name') || '');
  const [resource, setResource] = useState('');
  const [startTime, setStartTime] = useState('');
  const [selected, setSelected] = useState(RESOURCES[0]);
  const [tab, setTab] = useState('all');
  const [toast, setToast] = useState(null);
  const [busy, setBusy] = useState('');
  const [now, setNow] = useState(Date.now());
  const [loading, setLoading] = useState(true);

  const show = (text, type = 'ok') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = async () => {
    try {
      const r = await axios.get(`${API}/slots`);
      setSlots(r.data.data);
    } catch {
      show('Cannot reach server', 'err');
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
    const poll = setInterval(load, 3000);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(poll);
      clearInterval(tick);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('slotlock-name', userName);
  }, [userName]);

  const name = userName.trim();

  // Expired holds are shown as available straight away
  const view = slots.map((s) =>
    s.status === 'held' && new Date(s.holdExpiresAt).getTime() <= now
      ? { ...s, status: 'available' }
      : s
  );

  const ofActive = view.filter((s) => s.resource === selected);
  const count = (st) => ofActive.filter((s) => s.status === st).length;
  const shown = tab === 'all' ? ofActive : ofActive.filter((s) => s.status === tab);
  const freeIn = (r) => view.filter((s) => s.resource === r && s.status === 'available').length;

  const secondsLeft = (s) => Math.max(0, Math.ceil((new Date(s.holdExpiresAt).getTime() - now) / 1000));
  const fmt = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

  const act = async (id, action) => {
    if (!name) return show('Enter your name first', 'err');
    setBusy(id);
    try {
      await axios.post(`${API}/slots/${id}/${action}`, { userName: name });
      show(action === 'hold' ? 'Slot held for 2 minutes. Confirm now.' : 'Slot booked successfully.');
    } catch (e) {
      if (e.response?.status === 409 && action === 'hold') {
        show('Too late. Someone else just took this slot.', 'err');
      } else {
        show(e.response?.data?.message || 'Something went wrong', 'err');
      }
    }
    setBusy('');
    load();
  };

  const addSlot = async (e) => {
    e.preventDefault();
    if (!resource || !startTime) return show('Select a resource and a date', 'err');
    try {
      await axios.post(`${API}/slots`, {
        resource,
        startTime: new Date(startTime).toISOString(),
      });
      setSelected(resource);
      setResource('');
      setStartTime('');
      show('Slot added');
    } catch (e) {
      show(e.response?.data?.message || 'Something went wrong', 'err');
    }
    load();
  };

  return (
    <>
      <div className="header">
        <h1>SlotLock</h1>
        <p>Real-time slot booking with conflict-free holds</p>
      </div>

      <div className="container">
        <div className="panel">
          <h3>Your name</h3>
          <div className="row">
            <input
              placeholder="Enter your name to hold or book slots"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
            />
          </div>
        </div>

        <div className="layout">
          <aside className="sidebar">
            <h3>Resources</h3>
            {RESOURCES.map((r) => (
              <button
                key={r}
                className={`resource-item ${r === selected ? 'active' : ''}`}
                onClick={() => {
                  setSelected(r);
                  setTab('all');
                }}
              >
                <span>{r}</span>
                <small>{freeIn(r)} free</small>
              </button>
            ))}
          </aside>

          <main>
            <div className="title-row">
              <h2 className="active-title">{selected}</h2>
              <span className="live">Live</span>
            </div>

            <div className="panel">
              <h3>Add a slot</h3>
              <form className="row" onSubmit={addSlot}>
                <select value={resource} onChange={(e) => setResource(e.target.value)}>
                  <option value="">Select resource</option>
                  {RESOURCES.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <input type="datetime-local" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                <button type="submit">Add slot</button>
              </form>
            </div>

            <div className="stats">
              <div className="stat"><b style={{ color: '#059669' }}>{count('available')}</b><span>Available</span></div>
              <div className="stat"><b style={{ color: '#d97706' }}>{count('held')}</b><span>Held</span></div>
              <div className="stat"><b style={{ color: '#4b5563' }}>{count('booked')}</b><span>Booked</span></div>
            </div>

            <div className="tabs">
              {TABS.map((t) => (
                <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                  {t[0].toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="empty">Loading slots...</div>
            ) : shown.length === 0 ? (
              <div className="empty">No slots to show for {selected}.</div>
            ) : (
              <div className="grid">
                {shown.map((s) => {
                  const mine = s.heldBy === name;
                  return (
                    <div key={s._id} className={`card ${s.status}`}>
                      <h4>{new Date(s.startTime).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}</h4>
                      <p className="time">{new Date(s.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                      <span className={`badge ${s.status}`}>{s.status}</span>

                      {s.status === 'held' && (
                        <p className="info">
                          Held by <b>{mine ? 'you' : s.heldBy}</b>
                          <span className="timer"> {fmt(secondsLeft(s))}</span>
                        </p>
                      )}
                      {s.status === 'booked' && (
                        <p className="info">Booked by <b>{s.bookedBy === name ? 'you' : s.bookedBy}</b></p>
                      )}

                      <div className="actions">
                        {s.status === 'available' && (
                          <button disabled={busy === s._id} onClick={() => act(s._id, 'hold')}>
                            {busy === s._id ? 'Holding...' : 'Hold slot'}
                          </button>
                        )}
                        {s.status === 'held' && mine && (
                          <button className="btn-green" disabled={busy === s._id} onClick={() => act(s._id, 'confirm')}>
                            {busy === s._id ? 'Confirming...' : 'Confirm booking'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>

      {toast && <div className={`toast ${toast.type}`}>{toast.text}</div>}
    </>
  );
}