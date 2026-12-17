import { Link, NavLink, useNavigate } from "react-router";
import { useAuth } from "../auth/useAuth.js";

const LINKS = [
  ["/dashboard", "Dashboard"],
  ["/courses", "Courses"],
  ["/calendar", "Calendar"],
  ["/gpa", "GPA"],
  ["/study-log", "Study log"],
];

export default function NavBar({ theme, onToggleTheme }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="navbar">
      <div className="container">
        <Link to="/" className="brand">
          StudyHub
        </Link>

        {isAuthenticated && (
          <nav className="nav-links" aria-label="Main">
            {LINKS.map(([to, label]) => (
              <NavLink key={to} to={to}>
                {label}
              </NavLink>
            ))}
          </nav>
        )}

        <div className="nav-user">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? "Light" : "Dark"}
          </button>
          {isAuthenticated ? (
            <>
              <span className="muted">{user.name}</span>
              <button type="button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="button">
                Login
              </Link>
              <Link to="/register" className="button primary">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
