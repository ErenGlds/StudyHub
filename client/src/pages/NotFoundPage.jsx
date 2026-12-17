import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <div className="hero">
      <h1>404</h1>
      <p className="muted">This page does not exist.</p>
      <Link to="/" className="button primary">
        Back to home
      </Link>
    </div>
  );
}
