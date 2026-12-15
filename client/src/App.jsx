import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import Home from './Home';
import Book from './Book';
import MyBookings from './MyBookings';
import About from './About';
import FAQ from './FAQ';
import Login from './Login';
import NotFound from './NotFound';
import CookieBanner from './CookieBanner';
import { getUser, clearAuth } from './auth';

export default function App() {
  const [user, setUser] = useState(getUser());
  const navigate = useNavigate();

  useEffect(() => {
    const sync = () => setUser(getUser());
    window.addEventListener('slotlock-auth', sync);
    return () => window.removeEventListener('slotlock-auth', sync);
  }, []);

  const logout = () => {
    clearAuth();
    navigate('/login');
  };

  return (
    <div className="site">
      <nav className="nav">
        <div className="nav-inner">
          <Link to="/" className="brand">SlotLock</Link>
          <div className="links">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/book">Book a slot</NavLink>
            <NavLink to="/my-bookings">My bookings</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/faq">FAQ</NavLink>
          </div>
          <div className="nav-user">
            {user ? (
              <>
                <span className="who">{user.name}</span>
                <button className="btn-outline small" onClick={logout}>Log out</button>
              </>
            ) : (
              <Link to="/login" className="btn-link small">Log in</Link>
            )}
          </div>
        </div>
      </nav>

      <div className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/book" element={<Book />} />
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route path="/about" element={<About />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>

      <footer className="footer">
        <div className="footer-inner">
          <span>© 2026 SlotLock. Conflict-free booking for halls and labs.</span>
          <span className="footer-links">
            <Link to="/book">Book a slot</Link>
            <Link to="/my-bookings">My bookings</Link>
            <Link to="/faq">FAQ</Link>
            <Link to="/about">About</Link>
          </span>
        </div>
      </footer>

      <CookieBanner />
    </div>
  );
}