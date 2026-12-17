import { Navigate, useLocation } from "react-router";
import { useAuth } from "../auth/useAuth.js";
import AuthForm from "../components/AuthForm.jsx";

export default function LoginPage() {
  const { isAuthenticated, sessionExpired } = useAuth();
  const location = useLocation();
  const from = location.state?.from ?? "/dashboard";

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  return (
    <div className="card auth-card">
      <h1>Sign in</h1>
      {sessionExpired && (
        <div className="alert notice">
          Your session has expired. Please sign in again.
        </div>
      )}
      <AuthForm mode="login" />
    </div>
  );
}
