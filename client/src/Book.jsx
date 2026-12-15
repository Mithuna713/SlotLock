import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { getToken, getUser } from './auth';
import { API } from './config';

const TABS = ['all', 'available', 'held', 'booked'];
const RESOURCES = [
  'Seminar Hall 1', 'Seminar Hall 2', 'Ragam Hall', 'Geetham Hall', 'HPC Lab',
  'NMS Lab', 'Oracle Lab', 'Hall 360', 'Auditorium',
];
const MESSAGES = {
  hold: 'Slot held for 2 minutes. Confirm now.',
  confirm: 'Slot booked successfully.',
  cancel: 'Slot cancelled and released.',
};

export default function Book() {
  const [slots, setSlots] = useState([]);
  const [resource, setResource] = useState('');
  const [startTime, setStartTime] = useState('');
  const [selected, setSelected] = useState(RESOURCES[0]);
  const [tab, setTab] = useState('all');
  const [toast, setToast] = useState(null);
  const [busy, setBusy] = useState('');
  const [now, setNow] = useState(Date.now());
  const [loading, setLoading] = useState(true);

  const user = getUser();
  const name = user?.name || '';
  const authHeader = { headers: { Authorization: `Bearer ${getToken()}` } };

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
    if (!user) return show('Please log in first', 'err');
    setBusy(id);
    try {
      await axios.post(`${API}/slots/${id}/${action}`, {}, authHeader);
      show(MESSAGES[action]);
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
      await axios.post(
        `${API}/slots`,
        { resource, startTime: new Date(startTime).toISOString() },
        authHeader
      );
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
    <div className="book">
      <div className="page-head">
        <h1>Book a slot</h1>
        <p>Choose a hall or lab, hold a time and confirm within 2 minutes.</p>
      </div>

      {!user && (
        <div className="panel notice">
          You need an account to hold or book slots. <Link to="/login" className="inline-link">Log in or register</Link>
        </div>
      )}

      <div className="layout">
        <aside className="sidebar">
          <h3>Resources</h3>
          {RESOURCES.map((r) => (
            <button
              key={r}
              className={`resource-item ${r === selected ? 'active' : ''}`}
              onClick={() => { setSelected(r); setTab('all'); }}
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

          {user?.role === 'admin' && (
            <div className="panel">
              <h3>Add a slot (admin)</h3>
              <form className="row" onSubmit={addSlot}>
                <select value={resource} onChange={(e) => setResource(e.target.value)}>
                  <option value="">Select resource</option>
                  {RESOURCES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
                <input type="datetime-local" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                <button type="submit">Add slot</button>
              </form>
            </div>
          )}

          <div className="stats">
            <div className="stat"><b>{count('available')}</b><span>Available</span></div>
            <div className="stat"><b>{count('held')}</b><span>Held</span></div>
            <div className="stat"><b>{count('booked')}</b><span>Booked</span></div>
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
                const heldByMe = s.status === 'held' && s.heldBy === name;
                const bookedByMe = s.status === 'booked' && s.bookedBy === name;
                return (
                  <div key={s._id} className={`card ${s.status}`}>
                    <h4>{new Date(s.startTime).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}</h4>
                    <p className="time">{new Date(s.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    <span className={`badge ${s.status}`}>{s.status}</span>

                    {s.status === 'held' && (
                      <p className="info">
                        Held by <b>{heldByMe ? 'you' : s.heldBy}</b>
                        <span className="timer"> {fmt(secondsLeft(s))}</span>
                      </p>
                    )}
                    {s.status === 'booked' && (
                      <p className="info">Booked by <b>{bookedByMe ? 'you' : s.bookedBy}</b></p>
                    )}

                    <div className="actions">
                      {s.status === 'available' && (
                        <button disabled={busy === s._id} onClick={() => act(s._id, 'hold')}>
                          {busy === s._id ? 'Holding...' : 'Hold slot'}
                        </button>
                      )}
                      {heldByMe && (
                        <>
                          <button className="btn-green" disabled={busy === s._id} onClick={() => act(s._id, 'confirm')}>
                            {busy === s._id ? 'Please wait...' : 'Confirm'}
                          </button>
                          <button className="btn-outline" disabled={busy === s._id} onClick={() => act(s._id, 'cancel')}>
                            Release
                          </button>
                        </>
                      )}
                      {bookedByMe && (
                        <button className="btn-outline" disabled={busy === s._id} onClick={() => act(s._id, 'cancel')}>
                          {busy === s._id ? 'Cancelling...' : 'Cancel booking'}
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

      {toast && <div className={`toast ${toast.type}`}>{toast.text}</div>}
    </div>
  );
}