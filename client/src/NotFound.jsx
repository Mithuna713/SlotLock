import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="book" style={{ textAlign: 'center', padding: '80px 0' }}>
      <h1>Page not found</h1>
      <p className="text">The page you are looking for does not exist.</p>
      <Link to="/" className="btn-link">Go to home</Link>
    </div>
  );
}