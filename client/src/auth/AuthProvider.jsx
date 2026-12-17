import { useEffect, useMemo, useReducer, useState } from "react";
import {
  login as loginRequest,
  register as registerRequest,
} from "../api/auth.js";
import { setUnauthorizedHandler } from "../api/request.js";
import { AuthContext } from "./authContext.js";
import { clearSession, loadSession, saveSession } from "./session.js";

function reducer(state, action) {
  switch (action.type) {
    case "LOGGED_IN":
      return { user: action.user, token: action.token };
    case "LOGGED_OUT":
      return { user: null, token: null };
    default:
      return state;
  }
}

function initialState() {
  const session = loadSession();
  return session
    ? { user: session.user, token: session.token }
    : { user: null, token: null };
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      dispatch({ type: "LOGGED_OUT" });
      setSessionExpired(true);
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const value = useMemo(() => {
    function start(data) {
      saveSession(data);
      dispatch({ type: "LOGGED_IN", user: data.user, token: data.token });
      setSessionExpired(false);
      return data.user;
    }

    return {
      user: state.user,
      isAuthenticated: state.user !== null,
      sessionExpired,
      async login(email, password) {
        return start(await loginRequest(email, password));
      },
      async register(name, email, password) {
        return start(await registerRequest(name, email, password));
      },
      logout() {
        clearSession();
        dispatch({ type: "LOGGED_OUT" });
        setSessionExpired(false);
      },
    };
  }, [state, sessionExpired]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
