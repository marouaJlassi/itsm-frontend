import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="card empty" style={{ marginTop: 40 }}>
      <h1 style={{ fontSize: 56 }}>404</h1>
      <h3>Page not found</h3>
      <p>The page you're looking for doesn't exist.</p>
      <div style={{ marginTop: 16 }}><Link to="/" className="btn">Back to dashboard</Link></div>
    </div>
  );
}
