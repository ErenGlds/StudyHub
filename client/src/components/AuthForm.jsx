import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../auth/useAuth.js";
import ErrorMessage from "./ErrorMessage.jsx";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(mode, values) {
  const errors = {};
  if (mode === "register" && values.name.trim() === "") {
    errors.name = "Name is required";
  }
  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (mode === "register" && values.password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  }
  if (mode === "login" && values.password === "") {
    errors.password = "Password is required";
  }
  return errors;
}

function Field({ label, error, children }) {
  return (
    <label className="field">
      {label}
      {children}
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}

export default function AuthForm({ mode }) {
  const { login, register } = useAuth();
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [pending, setPending] = useState(false);
  const isRegister = mode === "register";

  const change = (field) => (event) =>
    setValues((current) => ({ ...current, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    const errors = validate(mode, values);
    setFieldErrors(errors);
    setServerError(null);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setPending(true);
    try {
      if (isRegister) {
        await register(
          values.name.trim(),
          values.email.trim(),
          values.password,
        );
      } else {
        await login(values.email.trim(), values.password);
      }
    } catch (err) {
      const hasFieldDetails =
        err.details &&
        typeof err.details === "object" &&
        !Array.isArray(err.details);
      if (hasFieldDetails) {
        setFieldErrors(err.details);
      } else {
        setServerError(err);
      }
      setPending(false);
    }
  }

  return (
    <form className="stack" onSubmit={handleSubmit} noValidate>
      <ErrorMessage error={serverError} />

      {isRegister && (
        <Field label="Name" error={fieldErrors.name}>
          <input
            type="text"
            value={values.name}
            onChange={change("name")}
            autoComplete="name"
          />
        </Field>
      )}

      <Field label="Email" error={fieldErrors.email}>
        <input
          type="email"
          value={values.email}
          onChange={change("email")}
          autoComplete="email"
        />
      </Field>

      <Field label="Password" error={fieldErrors.password}>
        <input
          type="password"
          value={values.password}
          onChange={change("password")}
          autoComplete={isRegister ? "new-password" : "current-password"}
        />
      </Field>

      <button type="submit" className="primary" disabled={pending}>
        {pending ? "Please wait..." : isRegister ? "Create account" : "Login"}
      </button>

      <p className="muted">
        {isRegister ? (
          <>
            Already have an account? <Link to="/login">Login</Link>
          </>
        ) : (
          <>
            No account? <Link to="/register">Register</Link>
          </>
        )}
      </p>
    </form>
  );
}
