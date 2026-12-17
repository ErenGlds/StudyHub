import { Navigate } from "react-router";
import { useAuth } from "../auth/useAuth.js";
import AuthForm from "../components/AuthForm.jsx";

export default function RegisterPage() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="card auth-card">
      <h1>Create account</h1>
      <AuthForm mode="register" />
    </div>
  );
}
