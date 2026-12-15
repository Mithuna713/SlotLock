import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { getUser } from './auth';
import { API } from './config';

export default function MyBookings() {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const name = getUser()?.name || '';

  useEffect(() => {
    const load = async () => {
      try {
        const r = await axios.get(`${API}/slots`);
        setSlots(r.data.data);
        setError('');
      } catch {
        setError('Cannot reach server');
      }
      setLoading(false);
    };
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, []);

  const mine = slots.filter(
    (s) => name && (s.bookedBy === name || (s.status === 'held' && s.heldBy === name))
  );
  const fmt = (d) =>
    new Date(d).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="book">
      <div className="page-head">
        <h1>My bookings</h1>
        <p>{name ? `Showing bookings for ${name}.` : 'Log in to see your bookings.'}</p>
      </div>

      {loading ? (
        <div className="empty">Loading...</div>
      ) : error ? (
        <div className="empty">{error}</div>
      ) : !name ? (
        <div className="empty">
          Please <Link to="/login" className="inline-link">log in</Link> to see your bookings.
        </div>
      ) : mine.length === 0 ? (
        <div className="empty">
          You have no bookings yet. <Link to="/book" className="inline-link">Book a slot</Link>
        </div>
      ) : (
        <div className="table">
          <div className="tr th"><span>Resource</span><span>Time</span><span>Status</span></div>
          {mine.map((s) => (
            <div className="tr" key={s._id}>
              <span><b>{s.resource}</b></span>
              <span>{fmt(s.startTime)}</span>
              <span><span className={`badge ${s.status}`}>{s.status === 'held' ? 'Held, confirm soon' : s.status}</span></span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}